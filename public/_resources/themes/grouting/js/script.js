var ONFIRE = ONFIRE || {};

$(document).ready(function () {

    ONFIRE = {
        settings   : {
            isIe8    : false,
            isIphone : (/iPhone|iPod/gi).test(navigator.appVersion),
            isIpad   : (/iPad/gi).test(navigator.appVersion),
            isAndroid: (/Android/gi).test(navigator.appVersion),
            isTouch  : false,
            easing   : 'cubic-bezier(0.77, 0, 0.175, 1)'
        },
        init       : function () {

            Hammer.defaults.stop_browser_behavior.touchAction = 'pan-y'


            if (!$.support.transition) {
                $.fn.transition = $.fn.animate;
            }
            if (this.settings.isIphone || this.settings.isIpad || this.settings.isAndroid) {
                this.settings.isTouch = true;
            }
            if (!$.support.leadingWhitespace) {
                this.settings.isIe8 = true;
            }

            this.page.init();
            this.map.init();
            this.caseStudies.init();
            this.forms.init();
        },
        page       : {
            navbarToggle: $(".navbar-toggle"),
            nav         : $("nav.navbar"),
            gallery     : $('.boat_gallery'),

            navbar: $("#navbar"),
            window: $(window),

            init     : function () {
                this.setup();
                this.events();
            },
            setup: function() {

                if ($('.other-items-widget').length) {
                    ONFIRE.page.otherItem();
                }

                if (this.gallery.length) {
                    this.gallery.onfiregallery();
                }

                //Level tabs if present.
                if ($('.tabbed-content').length > 0) {
                    this.tabLeveling(this.window);
                }
            },
            events: function() {
                var _this = this;

                if (this.window.width() > 767) {
                    this.navscroll(this.window, this.nav, 30);
                } else {
                    $("li.normal.has-children a.main-link").on("click", function (e) {
                        e.preventDefault();
                        var _this  = $(this),
                            parent = $(this).parent();

                        parent.toggleClass('opened');
                        if (parent.hasClass('opened')) {
                            _this.next('ul').show('300');
                        } else {
                            _this.next('ul').hide('300');
                        }
                    });
                }

                this.navbarToggle.on("click", function () {
                    $(this).toggleClass("active");
                });

                this.navbar.on('shown.bs.collapse', function () {
                    var _self = $(this);
                    var height = _this.window.height();
                    _this.navbar.css({height:(height + 100)});
                    _self.addClass("active")

                });
                this.navbar.on('hidden.bs.collapse', function () {
                    var _self = $(this);
                    _this.navbar.css({height:'auto'});
                    _self.removeClass("active")
                });

                $('li.search.link > a').on("click", function (e) {
                    e.preventDefault();

                    $(this).toggleClass('clicked');

                    var _this = $(this);
                    if (_this.hasClass('opened-search')) {
                        _this.removeClass('opened-search');

                        $('ul.navbar-nav li.search-form').fadeOut('300ms', function () {
                            $('ul.navbar-nav li.normal').fadeIn('300ms', function () {
                                $('ul.navbar-nav').removeClass('search-open');
                            });
                        });
                    } else {
                        _this.addClass('opened-search');
                        $('ul.navbar-nav li.normal').fadeOut('300ms').promise().done(function () {
                            $('ul.navbar-nav li.search-form').fadeIn('300ms', function () {
                                $('ul.navbar-nav').addClass('search-open');
                            });
                        });
                    }
                });
            },
            otherItem: function () {
                //    @todo hover effects

                var img     = $('.image-wrapper img'),
                    summary = $('.summary-holder .summary'),
                    item    = $('.other-items-widget a');

                item.hover(
                    function () {
                        _this = $(this);
                        img.fadeOut(250, function () {
                            img.attr('src', _this.data('image'));
                            img.fadeIn(250);
                        })

                        summary.fadeOut(250, function () {
                            summary.html(_this.data('summary'));
                            summary.fadeIn(250);
                        })
                    },
                    function () {
                        _this = $(this);

                    }
                );
            },


            navscroll  : function ($window, $this, $pos) {
                //var $this = this,

                $window.scroll(function (e) {
                    if ($window.scrollTop() > $pos) {
                        $this.css({
                            'position'  : 'fixed',
                            'margin-top': '0'
                        });
                    } else {
                        if ($window.width() > 767) {
                            $this.css({
                                'position'  : 'absolute',
                                'margin-top': '30px'
                            });
                        }
                    }
                });
            },
            tabLeveling: function ($window) {
                var tabs    = $('ul.main-tabs > li > a '),
                    tallest = '';

                tabs.each(function () {
                    $(this).height('auto');
                    if ($(this).outerHeight() > tallest) {
                        tallest = $(this).outerHeight();
                    }
                });

                tabs.each(function (e) {
                    $(this).innerHeight((tallest));
                });


            }
        },
        map        : {
            selector         : 'map',
            element          : '',
            coords           : '',
            lat              : '',
            lng              : '',
            set_coords       : '',
            current_zoom     : '',
            marker           : '',
            map              : '',
            bounds           : {}
            ,
            projection       : '',
            window_breakpoint: 750,
            window_small     : false,
            marker_count     : 400,
            init             : function () {
                var _this         = this;
                this.element      = $('#' + this.selector);
                this.lat          = this.element.data('lat');
                this.lng          = this.element.data('lon');
                this.current_zoom = 11;

                if (this.element.length) {
                    _this.setup();
                }
            }

            ,
            setup: function () {
                var lat     = ONFIRE.map.lat;
                var long    = ONFIRE.map.lng;
                this.coords = new google.maps.LatLng(lat, long);

                var myOptions = {
                    scrollwheel       : false,
                    zoom              : this.current_zoom,
                    center            : ONFIRE.map.coords,
                    mapTypeControl    : false,
                    mapTypeId         : google.maps.MapTypeId.ROADMAP,
                    streetViewControl : false,
                    panControl        : false,
                    zoomControlOptions: {
                        position: google.maps.ControlPosition.TOP_RIGHT
                    }
                };
                this.map      = new google.maps.Map(document.getElementById(this.selector), myOptions);

                var myMarkerOptions = {
                    position: this.coords,
                    map     : this.map,
                };

                this.marker = new google.maps.Marker(myMarkerOptions);
            }
        },
        caseStudies: {
            init: function () {
                var _this = this,
                    form  = $('.category-selector form');

                if (form.length > 0) {
                    _this.form(form);
                }

            },
            form: function (form) {
                var select = $('.category-selector form select');
                select.on('change', function () {
                    form.submit();
                });
            }
        },

        forms: {
            validation: $('.form-wrapper form'),
            init: function () {
                if (this.validation.length) {
                    this.validationSetup();
                    this.upload();
                    this.events();
                }
            },
            events: function () {
                if ($('.custom-checkbox').length) {
                    $('.custom-checkbox').on('change', 'input.customcheckbox', function () {
                        var _self = $(this);
                        var parent = _self.parent();
                        var toggle = parent.find('.toggle');

                        if (_self[0].checked) {
                            toggle.addClass('active');
                        } else {
                            toggle.removeClass('active');
                        }
                    });
                }
            },
            upload: function () {
                var inputs = document.querySelectorAll('input.customfile');
                Array.prototype.forEach.call(inputs, function (input) {
                    var label = input.nextElementSibling,
                        labelVal = label.innerHTML;

                    input.addEventListener('change', function (e) {
                        var fileName = '';
                        if (this.files && this.files.length > 1)
                            fileName = (this.getAttribute('data-multiple-caption') || '').replace('{count}', this.files.length);
                        else
                            fileName = e.target.value.split('\\').pop();

                        if (fileName)
                            label.querySelector('span').innerHTML = fileName;
                        else
                            label.innerHTML = labelVal;
                    });
                });
            },
            validationSetup: function () {
                this.validation.each(function (index, element) {
                    $(element).validate({
                        errorElement: 'span',
                        errorClass: 'message',
                        errorPlacement: function (error, element) {
                            if (element.parents('.upload-wrapper').length > 0) {
                                element.parents('.upload-wrapper').after(error);
                            } else {
                                element.after(error);
                            }
                        }
                    });
                });
            }
        }

    }
    ONFIRE.init();
})
;

/*!
 * Onfire Slider
 * Copywright 2014 Onfire Digital
 * Author: Aaron Conder
 * http://www.weareonfire.co.nz/
 */

(function($) {
    OnfireGallery = {
		gallery: '',
		main: '',
		loader: '',
		images: '',
		images_loaded: {},
		images_count: 0,
		current_image: '',
		current_index: 0,
		dir_nav: '',
		gallery_sizes: {},
		gallery_resize: true,
		gallery_height: 0,
		height_offset: 20,
		size_ratio: 0.5,
		large: false,
		running: false,
		device: false,
		settings: {},
		init: function(element, options) {
			this.setup(element, options);
			this.events();
			
			return this;
		},
		setup: function(element, options) {
			var _this = this;
			
			this.settings = $.extend({}, $.fn.onfiregallery.defaults, options);
			if( /Android|webOS|iPhone|iPad|iPod|BlackBerry/i.test(navigator.userAgent) ) {
				this.device = true;
			}	
			
			this.gallery = $(element);
			this.images = $('.gallery_image',element);
			this.main = $('.gallery_main',element);
			this.loader = $('.gallery_loader',element);
			this.closebtn = $('.gallery_close',element);
			this.dir_nav = $('.main_nav',element);
			
			this.preload();
			
			$(window).load(function() {
				_this.resize();
		  	});
			
		},
		preload: function() {
			var _this = this;
			if(this.images.length) {
				this.images_loaded = {};
				this.images_count = this.images.length;
				this.images.each(function(index,element) {
					var _self = $(element);
					var data_image = _self.data('large');
					var load_image = $('<img />');
					load_image.attr('src',data_image);
					load_image.load(function() {
						_this.images_loaded[data_image] = {
							'index': index,
							'object': load_image
						};
					});
				});
			}
		},
		events: function() {
			var _this = this;
			
			this.gallery.on('click','.gallery_image',function() {
				var _self = $(this);
				var data_image = _self.data('large');
				
				var image_object = _this.images_loaded[data_image];
				_this.main_open(function() {
					_this.show_image(image_object);
					_this.running = false;
				});
			});
			
			/*this.gallery.on('mouseover','.gallery_image',function() {
				var _self = $(this);
				var overlay = _self.find('.image_overlay');
				var icon = overlay.find('.gallery_plus');
				overlay.transition({opacity:1,duration:400,easing:ONFIRE.settings.easing,queue:false});
				icon.transition({rotate:90,duration:300,easing:ONFIRE.settings.easing,queue:false});
			});
			this.gallery.on('mouseout','.gallery_image',function() {
				var _self = $(this);
				var overlay = _self.find('.image_overlay');
				var icon = overlay.find('.gallery_plus');
				overlay.transition({opacity:0,duration:400,easing:ONFIRE.settings.easing,queue:false});
				icon.transition({rotate:0,duration:300,easing:ONFIRE.settings.easing,queue:false});
			});*/
			
			this.closebtn.on('click', function() {
				_this.main_close();
			});
			this.closebtn.on('mouseover',function() {
				var _self = $(this);
				_self.transition({scale:0.8,duration:300,easing:ONFIRE.settings.easing,queue:false});
			});
			this.closebtn.on('mouseout',function() {
				var _self = $(this);
				_self.transition({scale:1,duration:300,easing:ONFIRE.settings.easing,queue:false});
			});
			
			this.dir_nav.on('click', function() {
				if(_this.running == false) {
					var _self = $(this);
					if(_self.hasClass('nav_right')) {
						var direction = +1;
					} else {
						var direction = -1;
					}
					var next_index = (_this.current_index + direction) * 1;
					
					if(next_index < 0) {
						next_index = _this.images_count - 1;
					} else if(next_index >= _this.images_count) {
						next_index = 0;
					}
						
					_this.goto_image(next_index, direction);
				}
			});
			this.dir_nav.on('mouseover',function() {
				var _self = $(this);
				_self.transition({scale:0.8,duration:300,easing:ONFIRE.settings.easing,queue:false});
			});
			this.dir_nav.on('mouseout',function() {
				var _self = $(this);
				_self.transition({scale:1,duration:300,easing:ONFIRE.settings.easing,queue:false});
			});
			this.gallery.hammer({drag_block_horizontal:true}).on("swipe", function(event) {
				if(event.gesture && (event.gesture.direction == "left" || event.gesture.direction == "right")) {
					event.gesture.preventDefault()
					if(event.gesture.direction == "left") {
						var direction = +1;
					} else {
						var direction = -1;
					}
					var next_index = (_this.current_index + direction) * 1;
					
					if(next_index < 0) {
						next_index = _this.images_count - 1;
					} else if(next_index >= _this.images_count) {
						next_index = 0;
					}
						
					_this.goto_image(next_index, direction);
				}
			});
			
			$(window).resize(function() {
				_this.resize();
			});
		},
		main_open: function(callback) {
			var _this = this;
			if(this.gallery_resize) {
				this.set_height(_this.gallery_sizes.height,function() {
					_this.show_main();
					if(callback) {
						callback.call();
					}
				});
			} else {
				this.show_main();
				if(callback) {
					callback.call();
				}
			}
		},
		main_close: function(callback) {
			var _this = this;
			this.hide_main();
			if(this.gallery_resize) {
				this.set_height(_this.gallery_height,function() {
					if(callback) {
						callback.call();
					}
				});
			} else {
				if(callback) {
					callback.call();
				}
			}
		},
		show_main: function() {
			this.closebtn.css({display:'block'}).delay(200).transition({opacity:1,duration:300,easing:ONFIRE.settings.easing});
			this.main.css({display:'block'}).transition({opacity:1,duration:300,easing:ONFIRE.settings.easing});
			this.large = true;
			this.running = true;
		},
		hide_main: function() {
			var _this = this;
			this.closebtn.transition({opacity:0,duration:400,easing:ONFIRE.settings.easing}, function() {
				_this.closebtn.css({display:'none'});
			});
			this.main.transition({opacity:0,duration:400,easing:ONFIRE.settings.easing}, function() {
				_this.main.css({display:'none'});
				_this.main.find('.main_image').html('');
				_this.large = false;
				_this.running = false;
			});
		},
		show_image: function(object, callback) {
			var image = object['object'];
			image.css({opacity:0});
			this.main.find('.main_image').html(image);
			this.current_image = image;
			this.current_index = object.index;
			image.transition({opacity:1,duration:300,easing:ONFIRE.settings.easing}, function() {
				if(callback) {
					callback.call();	
				}
			});
		},
		goto_image: function(next_index, direction) {
			var _this = this;
			this.running = true;
			if(next_index != _this.current_index) {
				if(this.large) {
					var next_object = this.find_image(next_index);
					
					if(direction == 1) {
						var out_x = -10;
					} else {
						var out_x = 10;
					}
				
					this.current_image.transition({opacity:0,x:out_x,duration:300}, function() {
						_this.current_image.css({x:0});
						_this.show_image(next_object, function() {
							_this.running = false;	
						});
					});
				}
			}
		},
		find_image: function(index) {
			var toReturn; 
			$.each(this.images_loaded,function(i,element) {
				if(index == element.index) {
					toReturn = element;
					return false;
				}
			});
			return toReturn;
		},
		set_height: function(height,callback) {
			var adjusted_height = height + this.height_offset;
			this.main.css({height:height});
			this.gallery.transition({height:adjusted_height,duration:100,easing:ONFIRE.settings.easing,queue:false}, function() {
				if(callback) {
					callback.call();	
				}
			});
		},
		resize: function() {
			var _this = this;	
			var current_width = _this.gallery.width();
			this.gallery_sizes = {
				width: current_width,
				height: current_width * _this.size_ratio
			};
			
			var main_height = this.gallery.height();

			if(main_height < this.gallery_sizes.height) {
				this.gallery_resize = true;
				this.gallery_height = main_height;
				this.gallery.css({height:(main_height + this.height_offset)});
			} else {
				this.gallery_resize = false;
			}
		}
	}
	
    $.fn.onfiregallery = function(options) {
        return this.each(function(key, value){
            var _this = $(this);
            if (_this.data('onfiregallery')) {
				return _this.data('onfiregallery');
			}
            var onfiregallery = OnfireGallery.init(this, options);
            _this.data('onfiregallery', onfiregallery);
        });
	};
	
	$.fn.onfiregallery.defaults = {
        speed: 8000,
		auto: true,
		animateSpeed: 1000
	};
	
})(jQuery);
// Build /faq/ for the Grouting Services clone, using the site's own page shell
// and answers sourced only from the site's existing content.
import fs from 'fs';
import path from 'path';

const OUT = 'C:/Users/PC/.openclaw/workspace/projects/groutingservices-clone/public';
const shell = fs.readFileSync(path.join(OUT, 'careers-with-us/index.html'), 'utf8');

const faqs = [
  ['What does Grouting Services do?',
   'We are specialist civil engineering contractors providing a full range of specialist construction services in ground anchoring, micro-piling, soil nailing, post-tensioning, drilling and grouting. That is backed by strengthening and repair, technical design services, and an independent anchor inspection and testing service.'],
  ['How long have you been in business?',
   'Grouting Services has provided specialist civil engineering contracting services since 1971. Our services have progressively expanded to meet the growing need for specialist expertise in the civil engineering and construction markets.'],
  ['Where are you based, and where do you work?',
   'We are based in Auckland and work throughout New Zealand, with completed projects from Northland and Auckland through Waikato, the Bay of Plenty, Napier, Wellington and the South Island. Call us on +64 9 837 2510.'],
  ['What is grouting, and what techniques do you use?',
   'We operate a wide range of specialist grouting plant at pressures up to 1000psi, using proven cementitious mix designs including sand:cement, cement:bentonite and plasticisers. Techniques available in-house include ground improvement and soil stabilisation grouting for subsidence, bentonite/cement grouting to impregnate open soil, fissured rock grouting, void filling for collapses and sink holes, tube-a-manchette grouting for bridge substructures and foundations, high-pressure (5MPa) post-grouting in weak soils to improve anchor and soil nail bond capacity, and precast concrete grouting for panels, barriers and columns.'],
  ['What are ground anchors, and where are they used?',
   'Ground anchors are restraining devices used in retaining walls, dams, wharves, bridge abutments and foundations for buildings. They are stressed (active anchorage) to prevent structural movement and typically transfer their load over a fixed length. Tension anchors suit strong rock conditions; for soil or weak rock we use load distributive compressive (and tension) anchors. We are the recognised leader in rock and soil anchoring solutions for the civil engineering and construction markets.'],
  ['Do you install both permanent and temporary anchors?',
   'Yes. We design and construct both permanent and temporary anchors using multi-strand or stress bar. An anchor with a service life greater than 24 months is generally considered permanent, and permanent anchors always include a corrosion protection system. Our work follows BS 8081:1989, BS EN 1537:2000, FIP (1996) and the US Federal Highway Administration Geotechnical Engineering Circular No. 4.'],
  ['What is post-tensioning, and what is it used for?',
   'Post-tensioning is our founding specialist activity and a method of reinforcing concrete or other materials with high-strength steel multi-strands or bars (tendons). We have been actively involved in multi-strand and bar stressing for over 30 years and operate the internationally accepted VSL and OVM systems. Typical applications include office and apartment buildings, parking structures, slabs-on-ground, suspended slabs, bridges, piers and piles, sports stadiums, rock and soil anchors, and water tanks.'],
  ['Can you design as well as construct?',
   'Yes. We offer a full design and construct service for suspended slabs and slabs on grade, and our technical team regularly provides value engineering, budget estimates, ground anchor and post-tensioning component dimensions and material samples to consultants, architects, contractors and developers.'],
  ['What drilling capability do you have?',
   'We designed, engineered and built a fleet of specialist drilling rigs. That includes our HD180 anchoring rig (15 tonne pull-back, up to 4000kgm torque) and HD110 rig (8 tonne pull-back, 2340kgm), plus a Comacchio MC 400P for restricted access and low headroom work inside buildings, basements and small tunnels. We drill holes from 75mm to 300mm diameter to depths up to 50m, at inclinations from 5 to 90 degrees below horizontal, using rotary and rotary percussion systems.'],
  ['Do you strengthen and repair existing structures?',
   'Yes. Our strengthening work includes micro-piles (300mm or less in diameter) in tension or compression, our own G-Pile mini-piling system developed for seismic strengthening and uplift applications, external post-tensioning for new construction and retrofits, FRP strengthening with carbon and glass fibre solutions, and GPR slab scanning to locate post-tensioned tendons and reinforcement.'],
  ['Can you inspect and test existing anchors, including other contractors\u2019 installations?',
   'Yes. We offer an independent inspection and testing service for both our own installations and third party installations, and can set up maintenance programmes with asset managers and owners. Three classes of test are typically required: On-Site Proving Trial Testing, On-Site Suitability Testing and On-Site Acceptance Testing. Acceptance testing demonstrates an anchor\u2019s ability to withstand a load up to 1.5 times greater than its working load, and a detailed construction report is provided.'],
  ['What products and systems do you supply?',
   'We supply SAMWOO ground anchor technology (including SW-RCD, SW-SMART, SW-PCD and SW-PTF systems), OVM post-tensioning systems, BLUEY construction products for major civil infrastructure, and we are the Grout Grippa grout sock supplier and agent for New Zealand, Australia and the Pacific. We also supply high strength plastic centralisers for ground anchors, soil nails, mini-piles and rock bolts.'],
  ['Do you work on residential projects?',
   'Our work is predominantly commercial, civil and infrastructure. We do also build residential post-tensioned slabs, and we are happy to talk through what your project requires.'],
  ['Are you hiring?',
   'We are always interested in hearing from people who can add value. If you think you have got what it takes and can demonstrate a willingness and commitment to work in a team environment, we want to hear from you \u2014 see our Careers With Us page.'],
  ['How do I get in touch or request a quote?',
   'Call us on +64 9 837 2510, or use the form on our Contact Us page. Our team will come back to you to discuss your project and the right solution.'],
];

const item = ([q, a]) => `            <div class="faq-item">\n                <h2>${q}</h2>\n                <p>${a}</p>\n            </div>`;
const faqHtml = `    <section class="holder-page-first">
    <div class="container">
        <div class="row">
            <div class="col-sm-6 col-md-4">
                <h1 class="text-uppercase page-title">FAQs</h1>
            </div>
            <div class="col-sm-6 col-md-8">
                <p class="intro">Answers to the questions we are asked most often about our specialist civil engineering services \u2014 grouting, ground anchoring, post-tensioning, drilling, strengthening and anchor testing.</p>
            </div>
        </div>
    </div>
</section>
<section class="faq-list">
    <div class="wrapper">
        <div class="container">
            <div class="row">
                <div class="col-sm-12">
<style>
.faq-item{padding:22px 0;border-bottom:1px solid #e8e8e8}
.faq-item:first-child{padding-top:0}
.faq-item h2{font-size:21px;line-height:1.35;margin:0 0 10px}
.faq-item p{margin:0;max-width:900px}
.faq-cta{margin:36px 0 6px;padding:26px 28px;background:#f6f6f6;border-left:4px solid #f08a24}
.faq-cta h2{margin:0 0 8px;font-size:20px}
.faq-cta p{margin:0;max-width:900px}
</style>
${faqs.map(item).join('\n')}
            <div class="faq-cta">
                <h2>Still have a question?</h2>
                <p>Call us on <a href="tel:+6498372510">+64 9 837 2510</a> or <a href="/contact-us/">get in touch</a> \u2014 we are happy to talk through your project.</p>
            </div>
                </div>
            </div>
        </div>
    </div>
</section>

`;

let out = shell;
out = out.replace(/<title>[\s\S]*?<\/title>/, '<title>FAQs | Grouting Services</title>');
out = out.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Frequently asked questions about Grouting Services - specialist civil engineering contractors in Auckland: grouting, ground anchoring, post-tensioning, drilling, micro-piling, structural strengthening and anchor inspection and testing.">');
out = out.replace(/<link rel="canonical" href="[^"]*"[^>]*\/?>/, '<link rel="canonical" href="/faq/" />');

const startMarker = '<section class="holder-page-first">';
const endMarker = '<div class="foot-logos">';
const s = out.indexOf(startMarker);
const e = out.indexOf(endMarker);
if (s < 0 || e < 0) { console.error('markers not found', s, e); process.exit(1); }
out = out.slice(0, s) + faqHtml + out.slice(e);

// belated canonical insertion if the page had none
if (!/rel="canonical"/.test(out)) out = out.replace('</head>', '    <link rel="canonical" href="/faq/" />\n</head>');

fs.mkdirSync(path.join(OUT, 'faq'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'faq/index.html'), out);
console.log('written public/faq/index.html', out.length, 'bytes |', faqs.length, 'FAQs');

<?php
foreach ([
    'hero', 'mix-match', 'orbit', 'brand-showcase', 'problem', 'numbers', 'features', 'try-on-gallery', 'experience-center',
    'fit', 'privacy', 'testimonials', 'guides', 'roi-calculator', 'pricing', 'faq',
] as $section) {
    partial('sections/' . $section);
}

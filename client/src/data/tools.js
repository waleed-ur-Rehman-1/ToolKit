const RAW = [
  // PDF
  ['PDF to Word Converter','pdf','Extract text from PDF and download as an editable Word (.doc) file.'],
  ['JPG to PDF Converter','pdf','Combine JPG and PNG images into a single PDF document.'],
  ['PDF Compressor','pdf','Reduce PDF size with optimized object streams.'],
  ['Merge PDF Online','pdf','Combine multiple PDF files into one in your chosen order.'],
  ['Split PDF Online','pdf','Split a PDF into individual pages, one file per page.'],
  ['Word to PDF Converter','pdf','Convert text or HTML-based Word documents into a clean PDF.'],
  ['PDF to JPG Converter','pdf','Render every PDF page as a high-quality JPG image.'],
  ['PDF Page Rotator','pdf','Rotate all PDF pages by 90, 180 or 270 degrees.'],
  ['PDF Page Extractor','pdf','Extract specific pages from a PDF by range.'],
  ['PDF to Text Converter','pdf','Extract all text content from a PDF file.'],

  // Image
  ['Image Compressor','image','Reduce JPG, PNG and WebP size locally with quality control.','Up to 90% Off 📉'],
  ['Image Resizer','image','Resize any image to exact dimensions.'],
  ['Background Remover','image','Remove solid backgrounds from images to transparent PNG.','AI Magic ✨'],
  ['PNG to JPG Converter','image','Convert PNG images to JPG with a white background.'],
  ['JPG to PNG Converter','image','Convert JPG photos to lossless PNG.'],
  ['WebP to JPG Converter','image','Convert modern WebP images to universal JPG.'],
  ['Image Cropper Online','image','Crop an image by exact X, Y, width and height.'],
  ['Passport Photo Maker','image','Create a 35x45 mm passport photo at 300 DPI.'],
  ['Image to Text Converter','image','OCR: extract editable text from any image.'],
  ['Image Upscaler','image','Upscale images up to 4x with high-quality smoothing.'],

  // Text
  ['Word Counter','text','Count words, characters, sentences, paragraphs and reading time.'],
  ['Character Counter','text','Count characters with and without spaces.'],
  ['Sentence Counter','text','Count sentences in any text instantly.'],
  ['Case Converter','text','Convert text to upper, lower, title, sentence, camel, snake or kebab case.'],
  ['Remove Duplicate Lines','text','Delete duplicate lines while keeping order.'],
  ['Text Reverser','text','Reverse characters or word order.'],
  ['Text to Slug Converter','text','Turn any title into a clean URL slug.'],
  ['Lorem Ipsum Generator','text','Generate placeholder paragraphs, sentences or words.'],
  ['Text Diff Checker','text','Compare two texts line by line.'],
  ['Line Break Remover','text','Remove line breaks and collapse whitespace.'],

  // Dev
  ['JSON Formatter','dev','Pretty-print or minify JSON with custom indentation.'],
  ['JSON Validator','dev','Validate JSON and get clear error messages.'],
  ['Base64 Encoder Decoder','dev','Encode or decode Base64 text.'],
  ['URL Encoder Decoder','dev','Encode or decode URL components.'],
  ['UUID Generator','dev','Generate random UUID v4 identifiers.'],
  ['Regex Tester','dev','Test regular expressions with live match results.'],
  ['HTML Formatter','dev','Indent and format messy HTML.'],
  ['CSS Minifier','dev','Minify CSS by removing comments and whitespace.'],
  ['SQL Formatter','dev','Format SQL queries with keyword line breaks.'],
  ['JWT Decoder','dev','Decode JWT header and payload.'],

  // AI
  ['AI Paragraph Generator','ai','Write a paragraph on any topic in your chosen tone.'],
  ['AI Essay Writer','ai','Generate an essay of a target word count.'],
  ['AI Email Writer','ai','Draft professional emails in seconds.'],
  ['AI Text Summarizer','ai','Summarize long text into key points.','AI Magic ✨'],
  ['AI Cover Letter Generator','ai','Create a tailored cover letter for any job.'],
  ['AI Resume Summary Generator','ai','Write a professional resume summary.'],
  ['AI MCQ Generator','ai','Generate multiple-choice questions with answers.'],
  ['AI Quiz Generator','ai','Create a full quiz on any topic.'],
  ['AI Rewording Tool','ai','Rewrite text to be fresh and clear.'],
  ['AI Meeting Notes Generator','ai','Turn raw notes into clean meeting notes with action items.'],

  // SEO
  ['Meta Tag Generator','seo','Generate title, description, canonical and OG tags.'],
  ['Meta Description Generator','seo','Create a length-optimized meta description.'],
  ['XML Sitemap Generator','seo','Build a sitemap.xml from a list of URLs.'],
  ['Robots.txt Generator','seo','Create a robots.txt with allow and disallow rules.'],
  ['Schema Markup Generator','seo','Generate JSON-LD structured data snippets.'],
  ['Open Graph Generator','seo','Create Open Graph meta tags for social sharing.'],
  ['SERP Snippet Preview','seo','Preview how your page looks in Google results.'],
  ['Website Word Counter','seo','Count words in HTML page content.'],
  ['Website SEO Checker','seo','Audit title, description and heading basics.'],
  ['Redirect Checker','seo','Trace redirect chains and final URLs.'],

  // Calc
  ['Percentage Calculator','calc','Solve percentage, ratio and change problems.'],
  ['Age Calculator','calc','Calculate exact age from date of birth.'],
  ['Date Calculator','calc','Add or subtract days from a date.'],
  ['Time Duration Calculator','calc','Calculate time between two date-times.'],
  ['BMI Calculator','calc','Calculate body mass index and category.'],
  ['Loan EMI Calculator','calc','Calculate monthly EMI, total interest and payment.'],
  ['Mortgage Calculator','calc','Estimate monthly mortgage payments.'],
  ['Compound Interest Calculator','calc','Calculate future value with compound interest.'],
  ['Profit Margin Calculator','calc','Find profit and margin from revenue and cost.'],
  ['Salary Calculator','calc','Estimate net salary after tax and deductions.'],

  // Edu
  ['GPA Calculator','edu','Calculate weighted GPA from grades and credits.'],
  ['CGPA Calculator','edu','Combine previous CGPA with a new semester GPA.'],
  ['Grade Calculator','edu','Compute weighted course grade.'],
  ['Final Grade Calculator','edu','Find the score needed on the final exam.'],
  ['Percentage to Grade Calculator','edu','Convert percentage to letter grade.'],
  ['Scientific Calculator','edu','Evaluate expressions with sqrt, sin, cos, log and powers.'],
  ['Fraction Calculator','edu','Add, subtract, multiply or divide fractions.'],
  ['Quadratic Equation Solver','edu','Solve quadratic equations with real or complex roots.'],
  ['Laplace Transform Calculator','edu','Look up Laplace transforms for common functions.'],
  ['Unit Conversion Calculator','edu','Convert length and weight units.'],

  // Utility
  ['QR Code Generator','utility','Create downloadable QR codes for any text or URL.','Custom Styles 📲'],
  ['Barcode Generator','utility','Generate Code 128 barcodes as PNG.'],
  ['Password Generator','utility','Create strong random passwords.'],
  ['Random Number Generator','utility','Generate random numbers in a range.'],
  ['Coin Flip Simulator','utility','Flip a virtual coin.'],
  ['Stopwatch Online','utility','Precise browser stopwatch with start, pause and reset.'],
  ['Online Countdown Timer','utility','Simple countdown timer in seconds.'],
  ['Time Zone Converter','utility','Convert a date-time across time zones.'],
  ['Unit Converter','utility','Quick length and weight converter.'],
  ['Binary to Decimal Converter','utility','Convert between binary and decimal.'],

  // Career
  ['Resume Builder','career','Build a clean resume and download it as HTML.','ATS Ready 💼'],
  ['ATS Resume Checker','career','Compare resume keywords with a job description.'],
  ['Cover Letter Generator','career','Generate a cover letter with AI.'],
  ['Business Name Generator','career','Brainstorm business name ideas.'],
  ['Invoice Generator','career','Create an invoice and download it.'],
  ['YouTube Thumbnail Maker','career','Design a 1280x720 thumbnail with title text.'],
  ['YouTube Title Generator','career','Get AI title ideas for your video.'],
  ['YouTube Description Generator','career','Write a video description with AI.'],
  ['Instagram Bio Generator','career','Generate short bio ideas.'],
  ['Hashtag Generator','career','Create relevant hashtags from keywords.'],

  // Extras
  ['Bio Link Generator','career','Create a single page for all your links and publish it.','Featured ★'],
  ['Portfolio Builder','career','Build a portfolio with templates and share two secure links.','Featured ★'],
  ['Typing Speed Test','text','Measure your WPM and typing accuracy online.','New ⚡'],
  ['Space Typing Battle','text','Arcade typing game: destroy falling words with your keyboard.','New ⚡'],
  ['Favicon Generator Online','image','Generate favicons and app icons plus ICO, SVG and ZIP.','Pro ⚡'],
  ['HEIC to JPG Converter','image','Convert iPhone HEIC photos to JPG locally in your browser.','New ⚡'],
  ['LinkGuard URL Security Scanner','dev','Scan any URL for SSL, DNS, headers and phishing signals.','New 🛡️'],
  ['Fake Chat Generator','image','Create realistic chat screenshots and download PNG.','Trending 🔥'],
  ['Video Compressor Online','image','Compress videos locally in your browser.','100% Private 🔒'],
  ['Image Metadata Privacy Cleaner','image','Inspect and strip EXIF and GPS metadata from images.','100% Private 🛡️'],
  ['All-in-One File Converter','pdf','Convert images, PDFs and text files locally.','Multi-Format 🔄'],
  ['Text to Handwriting','text','Turn typed text into a realistic handwritten page.','Realistic ✍️'],
  ['QR Code Scanner','utility','Scan QR codes with your camera or by uploading an image.','Camera & File 📷'],
  ['Meme Generator Online','image','Add captions to your image and download a meme.','Viral Fun 😂'],
  ['NonaDate Profile Creator','career','Create a dating profile card and publish it to the public board.','Free'],
];

export const slugify = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const CATEGORIES = {
  pdf:     { label: 'PDF & Documents', icon: '📄', bg: '#fee2e2', fg: '#dc2626' },
  image:   { label: 'Images & Media',   icon: '🖼️', bg: '#fef3c7', fg: '#d97706' },
  text:    { label: 'Text & Writing',   icon: '✍️', bg: '#dbeafe', fg: '#2563eb' },
  dev:     { label: 'Dev & Web',        icon: '💻', bg: '#ede9fe', fg: '#7c3aed' },
  ai:      { label: 'AI Tools',         icon: '🤖', bg: '#dcfce7', fg: '#16a34a' },
  seo:     { label: 'SEO & Website',    icon: '🔍', bg: '#cffafe', fg: '#0891b2' },
  calc:    { label: 'Calculators',      icon: '🧮', bg: '#fce7f3', fg: '#db2777' },
  edu:     { label: 'Education',        icon: '🎓', bg: '#e0e7ff', fg: '#4338ca' },
  utility: { label: 'QR & Utility',     icon: '⚙️', bg: '#f1f5f9', fg: '#475569' },
  career:  { label: 'Career & Social',  icon: '💼', bg: '#ffedd5', fg: '#ea580c' },
};

export const TOOLS = RAW.map(([name, category, desc, badge], i) => ({
  id: i + 1,
  name,
  slug: slugify(name),
  category,
  desc,
  badge: badge || '',
}));
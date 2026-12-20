import * as Pdf from './pdfTools.jsx';
import * as Img from './imageTools.jsx';
import * as Txt from './textTools.jsx';
import * as Dev from './devTools.jsx';
import * as AI from './aiTools.jsx';
import * as Seo from './seoTools.jsx';
import * as Calc from './calcTools.jsx';
import * as Edu from './eduTools.jsx';
import * as Util from './utilityTools.jsx';
import * as Career from './careerTools.jsx';
import * as Creator from './creatorTools.jsx';
import * as Media from './mediaTools.jsx';
import * as Game from './gameTools.jsx';

export const TOOL_COMPONENTS = {
  // PDF
  'pdf-to-word-converter': Pdf.PdfToWord,
  'jpg-to-pdf-converter': Pdf.JpgToPdf,
  'pdf-compressor': Pdf.PdfCompressor,
  'merge-pdf-online': Pdf.MergePdf,
  'split-pdf-online': Pdf.SplitPdf,
  'word-to-pdf-converter': Pdf.WordToPdf,
  'pdf-to-jpg-converter': Pdf.PdfToJpg,
  'pdf-page-rotator': Pdf.PdfRotator,
  'pdf-page-extractor': Pdf.PdfExtractor,
  'pdf-to-text-converter': Pdf.PdfToText,

  // Image
  'image-compressor': Img.ImageCompressor,
  'image-resizer': Img.ImageResizer,
  'background-remover': Img.BackgroundRemover,
  'png-to-jpg-converter': Img.PngToJpg,
  'jpg-to-png-converter': Img.JpgToPng,
  'webp-to-jpg-converter': Img.WebpToJpg,
  'image-cropper-online': Img.ImageCropper,
  'passport-photo-maker': Img.PassportPhoto,
  'image-to-text-converter': Img.ImageToText,
  'image-upscaler': Img.ImageUpscaler,

  // Text
  'word-counter': Txt.WordCounter,
  'character-counter': Txt.CharacterCounter,
  'sentence-counter': Txt.SentenceCounter,
  'case-converter': Txt.CaseConverter,
  'remove-duplicate-lines': Txt.RemoveDuplicates,
  'text-reverser': Txt.TextReverser,
  'text-to-slug-converter': Txt.TextToSlug,
  'lorem-ipsum-generator': Txt.LoremIpsum,
  'text-diff-checker': Txt.TextDiff,
  'line-break-remover': Txt.LineBreakRemover,

  // Dev
  'json-formatter': Dev.JsonFormatter,
  'json-validator': Dev.JsonValidator,
  'base64-encoder-decoder': Dev.Base64Tool,
  'url-encoder-decoder': Dev.UrlTool,
  'uuid-generator': Dev.UuidGenerator,
  'regex-tester': Dev.RegexTester,
  'html-formatter': Dev.HtmlFormatter,
  'css-minifier': Dev.CssMinifier,
  'sql-formatter': Dev.SqlFormatter,
  'jwt-decoder': Dev.JwtDecoder,
  'linkguard-url-security-scanner': Dev.LinkGuardScanner,

  // AI
  'ai-paragraph-generator': AI.AIParagraph,
  'ai-essay-writer': AI.AIEssay,
  'ai-email-writer': AI.AIEmail,
  'ai-text-summarizer': AI.AISummarizer,
  'ai-cover-letter-generator': AI.AICoverLetter,
  'ai-resume-summary-generator': AI.AIResumeSummary,
  'ai-mcq-generator': AI.AIMcq,
  'ai-quiz-generator': AI.AIQuiz,
  'ai-rewording-tool': AI.AIReword,
  'ai-meeting-notes-generator': AI.AIMeetingNotes,

  // SEO
  'meta-tag-generator': Seo.MetaTagGenerator,
  'meta-description-generator': Seo.MetaDescription,
  'xml-sitemap-generator': Seo.SitemapGenerator,
  'robots-txt-generator': Seo.RobotsGenerator,
  'schema-markup-generator': Seo.SchemaGenerator,
  'open-graph-generator': Seo.OpenGraphGenerator,
  'serp-snippet-preview': Seo.SerpPreview,
  'website-word-counter': Seo.WebsiteWordCounter,
  'website-seo-checker': Seo.SeoChecker,
  'redirect-checker': Seo.RedirectChecker,

  // Calc
  'percentage-calculator': Calc.PercentageCalculator,
  'age-calculator': Calc.AgeCalculator,
  'date-calculator': Calc.DateCalculator,
  'time-duration-calculator': Calc.TimeDuration,
  'bmi-calculator': Calc.BmiCalculator,
  'loan-emi-calculator': Calc.EmiCalculator,
  'mortgage-calculator': Calc.MortgageCalculator,
  'compound-interest-calculator': Calc.CompoundInterest,
  'profit-margin-calculator': Calc.ProfitMargin,
  'salary-calculator': Calc.SalaryCalculator,

  // Edu
  'gpa-calculator': Edu.GpaCalculator,
  'cgpa-calculator': Edu.CgpaCalculator,
  'grade-calculator': Edu.GradeCalculator,
  'final-grade-calculator': Edu.FinalGrade,
  'percentage-to-grade-calculator': Edu.PercentageToGrade,
  'scientific-calculator': Edu.ScientificCalculator,
  'fraction-calculator': Edu.FractionCalculator,
  'quadratic-equation-solver': Edu.QuadraticSolver,
  'laplace-transform-calculator': Edu.LaplaceCalculator,
  'unit-conversion-calculator': Edu.UnitConversionCalculator,

  // Utility
  'qr-code-generator': Util.QrCodeGenerator,
  'barcode-generator': Util.BarcodeGenerator,
  'password-generator': Util.PasswordGenerator,
  'random-number-generator': Util.RandomNumber,
  'coin-flip-simulator': Util.CoinFlip,
  'stopwatch-online': Util.Stopwatch,
  'online-countdown-timer': Util.CountdownTimer,
  'time-zone-converter': Util.TimeZoneConverter,
  'unit-converter': Util.UnitConverter,
  'binary-to-decimal-converter': Util.BinaryToDecimal,
  'qr-code-scanner': Util.QrScanner,

  // Career
  'resume-builder': Career.ResumeBuilder,
  'ats-resume-checker': Career.AtsChecker,
  'cover-letter-generator': Career.CoverLetterGenerator,
  'business-name-generator': Career.BusinessNameGenerator,
  'invoice-generator': Career.InvoiceGenerator,
  'youtube-thumbnail-maker': Career.YoutubeThumbnail,
  'youtube-title-generator': Career.YoutubeTitle,
  'youtube-description-generator': Career.YoutubeDescription,
  'instagram-bio-generator': Career.InstagramBio,
  'hashtag-generator': Career.HashtagGenerator,

  // Creator extras
  'bio-link-generator': Creator.BioLinkGenerator,
  'portfolio-builder': Creator.PortfolioBuilder,
  'fake-chat-generator': Creator.FakeChatGenerator,
  'text-to-handwriting': Creator.TextToHandwriting,
  'meme-generator-online': Creator.MemeGenerator,
  'nonadate-profile-creator': Creator.DatingProfileCreator,

  // Media extras
  'favicon-generator-online': Media.FaviconGenerator,
  'heic-to-jpg-converter': Media.HeicToJpg,
  'video-compressor-online': Media.VideoCompressor,
  'image-metadata-privacy-cleaner': Media.MetadataCleaner,
  'all-in-one-file-converter': Media.AllInOneConverter,

  // Games
  'typing-speed-test': Game.TypingSpeedTest,
  'space-typing-battle': Game.SpaceTypingBattle,
};
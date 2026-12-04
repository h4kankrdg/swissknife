import type { HelpText } from '@/lib/tool-help'

/**
 * Search titles, steps and answers for each tool. Keep the facts the same as
 * in the tool itself, and update the Turkish and Spanish versions too.
 */
const help: Record<string, HelpText> = {
  'json-formatter': {
    title: 'JSON Formatter & Validator Online, Free',
    steps: [
      'Paste your JSON into the box.',
      'Choose Format JSON to make it easy to read, or Compact JSON to make it as small as possible.',
      'Copy the result. If the JSON has a mistake, the error message helps you find it.',
    ],
    faq: [
      ['Is it safe to paste private JSON?', 'Your JSON is checked and formatted in your browser. It is never sent to a server.'],
      ['Why did a long number change?', 'Browsers cannot store every very large or very precise number exactly. The tool warns you and shows the number before and after. To keep such a number exact, put it in quotes so it is stored as text.'],
      ['What happens if a key appears twice?', 'Only the last value in the same object is kept. The tool names the repeated keys, so you can check whether you lost something.'],
    ],
  },
  'uuid-generator': {
    title: 'UUID Generator: Create Up to 100 at Once',
    steps: ['Enter how many UUIDs you need, from 1 to 100.', 'Choose Generate UUIDs.', 'Copy the whole list. Each UUID is on its own line.'],
    faq: [
      ['Which UUID version does it make?', 'Version 4, which is made from random data. It does not contain the time or anything about your device.'],
      ['Can two UUIDs be the same?', 'In theory yes, but version 4 has 122 random bits, so a repeat is extremely unlikely.'],
      ['Can I use a UUID as a password?', 'It is better not to. UUIDs are meant to identify things, and they often end up in addresses and logs. Use the Password Generator for passwords.'],
    ],
  },
  'sha256-hash': {
    title: 'SHA-256 Hash Generator for Text, Online',
    steps: ['Type or paste your text.', 'Choose Generate SHA-256.', 'Copy the hash, which always has 64 characters.'],
    faq: [
      ['Can a SHA-256 hash be turned back into text?', 'There is no way to reverse it. But someone can guess short or common text by hashing many guesses and comparing the results, so a hash does not hide that kind of text.'],
      ['Why is my hash different from the one I expected?', 'Every character counts, including spaces and line breaks. Even one change gives a completely different hash. This tool reads text as UTF-8.'],
      ['Can I use it to store passwords or check files?', 'No. Passwords need a slower method made for them, such as Argon2 or bcrypt. This tool does not hash files either, only text.'],
    ],
  },
  'text-case-converter': {
    title: 'Text Case Converter: Uppercase, camelCase & More',
    steps: ['Type or paste your text.', 'Choose a style, such as Title Case, UPPERCASE or snake_case.', 'Choose Convert text, then copy the result.'],
    faq: [
      ['Which styles can I choose?', 'Sentence case, Title Case, UPPERCASE and lowercase for normal writing. For code, you can choose camelCase, kebab-case and snake_case.'],
      ['When do people use each code style?', 'camelCase is common for names in JavaScript, snake_case in Python and databases, and kebab-case in web addresses and CSS.'],
      ['Does it follow Turkish rules for i and I?', 'No. It uses the general rule, where i becomes I. Turkish uses İ instead, so check those letters in Turkish text.'],
    ],
  },
  'image-compressor': {
    title: 'Compress JPEG, PNG & WebP Images Without Uploading',
    steps: [
      'Choose a JPEG, PNG or WebP image of up to 50 MB.',
      'Choose JPEG or WebP, then set the quality. You can also set the longest side in pixels.',
      'Choose Compress image, compare the sizes and download the result.',
    ],
    faq: [
      ['How can I make a photo much smaller?', 'Set a maximum size. Phone photos are often much bigger than a website or email needs, so fewer pixels usually help more than lower quality. You can start with 1920 pixels.'],
      ['Should I choose JPEG or WebP?', 'WebP files are often smaller and can be transparent. JPEG works almost everywhere, including in older programs, but it turns transparent areas white.'],
      ['Does it remove the photo’s location?', 'Yes. The new file is made from the picture only, so details such as its location are not copied. To remove them without changing the quality, use the Metadata Inspector & Remover.'],
    ],
  },
  'pdf-merger': {
    title: 'Merge PDF Files Free, Without Uploading',
    steps: ['Choose or drop up to 50 PDFs, with a total size of up to 200 MB.', 'Use the arrows to put them in the right order.', 'Choose Merge PDFs, then download the new file.'],
    faq: [
      ['Are my PDFs uploaded?', 'No. They are joined in your browser and never leave your device, which is useful for contracts, bills and school work.'],
      ['Does merging lower the quality?', 'No. Pages are copied as they are, so their text and pictures keep their quality. Bookmarks and some form features may not be copied.'],
      ['Why can’t I add my PDF?', 'It may be damaged or password-protected. If you know the password, save a copy without it in your PDF program, then add that copy.'],
    ],
  },
  'qr-generator': {
    title: 'Free QR Code Generator: PNG or SVG, Never Expires',
    steps: ['Type or paste a link or any text.', 'Choose an error correction level, then choose Generate QR code.', 'Test it with your phone, then download it as a PNG or SVG.'],
    faq: [
      ['Do these QR codes expire?', 'No. Your text or link is stored in the code itself and does not go through our site. A link only stops working if the page it opens is removed or moved.'],
      ['Should I download a PNG or SVG?', 'Use SVG for printing, because it stays sharp at any size. PNG works almost everywhere, and you can make it up to 2048 pixels wide.'],
      ['Which error correction level should I choose?', 'Choose a higher level if the code could be scratched or partly covered, such as on a sticker. A lower level makes a simpler code, which is easier to scan when it is small.'],
    ],
  },
  'pdf-splitter': {
    title: 'Split PDF: Extract the Pages You Need, Free',
    steps: ['Choose a PDF of up to 200 MB.', 'Type the pages to keep, such as 1-3, 5, 8-.', 'Choose Create new PDF and download it. Your original file does not change.'],
    faq: [
      ['How do I delete a page from a PDF?', 'Type every page except the one you want to remove. For example, to remove page 4 from a 10-page PDF, type 1-3, 5-10.'],
      ['Can I change the page order?', 'Yes. Pages follow the order you type, so 3, 1-2 puts page 3 first.'],
      ['Does it save each page as its own file?', 'No. It puts all the pages you choose into one new PDF. To make several files, use the tool once for each one.'],
    ],
  },
  'images-to-pdf': {
    title: 'JPG, PNG & WebP to PDF Converter, Free',
    steps: ['Add up to 50 JPEG, PNG or WebP images, with a total size of up to 200 MB.', 'Put them in order and choose A4, US Letter or the same size as each image.', 'Choose Create PDF, then download it.'],
    faq: [
      ['Can I put several photos in one PDF?', 'Yes. Each photo gets its own page, in the order you choose. This is useful for homework, receipts and scanned documents.'],
      ['Will my photos be cropped?', 'No. The whole photo is shown and is never stretched. On A4 and US Letter pages, wide photos use sideways pages.'],
      ['Can I add iPhone HEIC photos?', 'Not yet. Save or export them as JPEG first, then add them here.'],
    ],
  },
  'audio-cutter': {
    title: 'Audio Cutter: Trim MP3s or Save Sound From Video',
    steps: ['Choose an audio or video file of up to 15 minutes and 200 MB.', 'Type the start and end times, or use the player’s position.', 'Choose Cut audio, listen to the clip and download it.'],
    faq: [
      ['Why is my clip a WAV file?', 'WAV keeps the decoded sound without compressing it again. It is usually bigger than an MP3, but most audio programs can open it.'],
      ['Can I save the sound from a video?', 'Yes. Choose a video, and only its sound is used. For longer videos or smaller files, try Sound only in the Video Converter.'],
      ['Can I make a ringtone with it?', 'You can cut the part you want, but your phone may need another format. For example, iPhone ringtones do not use WAV.'],
    ],
  },
  'screen-recorder': {
    title: 'Free Online Screen Recorder, No Download or Watermark',
    steps: [
      'Turn on the microphone option if you want to record your voice.',
      'Choose Start recording, then pick a screen, window or tab.',
      'Choose Stop recording, then download the video before you leave the page.',
    ],
    faq: [
      ['Can I record the computer’s sound?', 'It depends on your browser, your system and what you choose to record. If your browser can share the sound, you will see that option when you choose what to record. Recording a tab often works best.'],
      ['Does it work on phones?', 'Usually not, because most phone browsers cannot record the screen. Many phones have their own screen recorder.'],
      ['How do I turn the recording into an MP4?', 'Many browsers save recordings as WebM. Open the recording in our Video Converter and choose MP4.'],
    ],
  },
  'csv-json-converter': {
    title: 'CSV to JSON and JSON to CSV Converter, Free',
    steps: ['Choose CSV to JSON or JSON to CSV, then paste your data.', 'Choose the separator. For CSV, the tool can find it for you.', 'Convert the data, read any notes, then copy or download the result.'],
    faq: [
      ['Why does Excel show everything in one column?', 'Your version of Excel may expect semicolons, which is common in Turkey and much of Europe. Choose a semicolon as the separator and convert again.'],
      ['Will numbers such as 007 lose their zeros?', 'Not when you convert CSV to JSON, because every value stays as text. But if you open a CSV file directly in Excel, it may remove the zeros. Import that column as text instead.'],
      ['What happens to lists inside JSON?', 'A CSV cell cannot hold a list, so lists and nested objects are written as JSON text inside the cell. The tool tells you when this happens.'],
    ],
  },
  'word-counter': {
    title: 'Word & Character Counter With Reading Time',
    steps: ['Type or paste your text.', 'Check the word, character, sentence and paragraph counts as you write.', 'Choose Reset to start again.'],
    faq: [
      ['Are spaces counted as characters?', 'You get both numbers: one with spaces and one without. Check which one your school, website or app uses.'],
      ['How is the reading time worked out?', 'It assumes you read 200 words a minute. Difficult text usually takes longer, and so does reading aloud.'],
      ['Why is the sentence count an estimate?', 'A full stop does not always end a sentence. Abbreviations such as “Dr.” can be counted as the end of one.'],
    ],
  },
  'password-generator': {
    title: 'Strong Random Password Generator, Free & Private',
    steps: ['Choose a length from 8 to 128 characters.', 'Choose the kinds of characters. You can also leave out lookalikes such as O and 0.', 'Choose Generate password, copy it and save it in a password manager.'],
    faq: [
      ['Do you save my password?', 'No. It is made on your device with your browser’s secure random generator. We never receive it.'],
      ['How long should a password be?', 'For a password manager, 16 characters or more is a good choice. Adding length usually helps more than adding one or two symbols.'],
      ['What do the bits mean?', 'They estimate how hard the password is to guess. Each extra bit doubles the number of possible passwords.'],
    ],
  },
  'unit-converter': {
    title: 'Unit Converter: Length, Weight, Temperature & More',
    steps: ['Choose a type, such as length, weight or temperature.', 'Type an amount, then choose the units to convert from and to.', 'The result appears as you type. Use Swap to convert the other way.'],
    faq: [
      ['What can I convert?', 'Length, weight, temperature, volume, area, speed, time and data size, such as centimeters to inches, pounds to kilograms or Celsius to Fahrenheit.'],
      ['Why are US and UK gallons different?', 'They have different sizes. A US gallon is about 3.79 liters and a UK gallon is about 4.55 liters, so check which one a recipe or manual means.'],
      ['What is the difference between MB and MiB?', 'Here, a megabyte (MB) is 1,000,000 bytes and a mebibyte (MiB) is 1,048,576 bytes. This is why a drive can look smaller on a computer that counts in the second way.'],
    ],
  },
  'fancy-text-generator': {
    title: 'Fancy Text Generator: 104 Fonts to Copy & Paste',
    steps: ['Type up to 500 characters.', 'Look through the styles, or choose a type such as Letters or Decorated.', 'Copy the one you like and paste it into your profile, post or game.'],
    faq: [
      ['Can I use it on Instagram, TikTok or Discord?', 'Often, yes. The styles are made from special characters, so you can paste them like normal text. Some apps block or change certain characters, especially in usernames.'],
      ['Why do some letters show up as boxes?', 'The device or app you are using cannot show that character. Try another style, and check it on someone else’s phone too.'],
      ['Do Turkish letters work?', 'Yes. Letters such as ğ, ş and ü keep their marks in many styles. A letter that a style does not have stays as it is.'],
    ],
  },
  'background-remover': {
    title: 'Free Background Remover: Photos Stay on Your Device',
    steps: [
      'Choose a JPEG, PNG or WebP photo of up to 50 MB. The AI model can start downloading straight away.',
      'Choose Remove background.',
      'Keep the background transparent or choose a color, then download the PNG.',
    ],
    faq: [
      ['Is my photo uploaded?', 'No. The AI runs on your device. The first time, your browser downloads the AI model from Hugging Face (84 MB for a graphics card or 42 MB for a processor), but your photo is not sent there.'],
      ['Why does it take longer the first time?', 'Most of the wait is for the model. Your browser normally keeps it, so later photos are faster. On a processor, each photo can take 20 seconds or more.'],
      ['Which photos work best?', 'Clear photos of people. Pets and simple objects often work too, but glass and shiny or patterned products can come out partly see-through. Photos over about 24 megapixels are made smaller.'],
    ],
  },
  transcriber: {
    title: 'Free MP3 & MP4 to Text Transcription, 57 Languages',
    steps: [
      'Choose an audio or video file of up to 30 minutes and 200 MB.',
      'Choose the spoken language and the Accurate or Fast AI model, then choose Transcribe.',
      'Check the text, then copy it or download it as text, SRT or VTT.',
    ],
    faq: [
      ['Is my recording uploaded?', 'No. The AI runs on your device. The first time, your browser downloads the AI model you choose from Hugging Face. It is 76 to 240 MB, so use Wi-Fi if you can.'],
      ['Can it make subtitles?', 'Yes. Download an SRT or VTT file and add it to your video in a player, editor or website that supports subtitles. Check the text and timing first.'],
      ['How accurate is it?', 'Clear speech works best. Accents, noise, people talking at once and some languages can cause more mistakes. Always check names and numbers. It does not label who is speaking.'],
    ],
  },
  'video-converter': {
    title: 'Video Converter & Compressor: MP4 Without Uploading',
    steps: [
      'Choose an MP4, MOV, MKV, WebM or TS video of up to 2 GB.',
      'Choose MP4, Smaller MP4 or Sound only. If you like, choose a start and end time.',
      'Choose Convert. Keep the tab open until it is done, then download the new file.',
    ],
    faq: [
      ['How do I compress a video to 10 MB?', 'Choose Smaller MP4 and enter 10. The tool works out the quality and picture size that should fit. Long videos can look blurry at a small size, so cutting them shorter helps.'],
      ['Does it remove the video’s location?', 'Yes. The new file leaves out the location and other tags saved with the video. It does not change anything you can see or hear in the video.'],
      ['Why can’t my video be converted?', 'The tool uses your browser’s own video support, so not every video works in every browser. Chrome and Edge usually support the most types. New files can be up to 500 MB.'],
    ],
  },
  'photo-upscaler': {
    title: 'Free AI Photo Upscaler: 2x or 4x, No Upload',
    steps: [
      'Choose a JPEG, PNG or WebP photo of up to 50 MB.',
      'Choose 2 or 4 times larger, then choose Upscale photo.',
      'View the result at its actual size, then download it as a PNG or JPEG.',
    ],
    faq: [
      ['Should I choose 2 or 4 times larger?', 'Start with 2. It usually looks more natural, especially on faces. At 4, the AI has to add more detail, which can change eyes, small faces and text.'],
      ['How large can my photo be?', 'For 2 times larger, use photos of up to about 4 megapixels. For 4 times larger, the limit is about 1 megapixel. Results can have up to about 16.8 megapixels.'],
      ['Can it make unreadable text or a blurry face clear?', 'Not reliably. The AI guesses the missing details, and they can be wrong. Do not use the result as proof or to identify someone.'],
    ],
  },
  'metadata-remover': {
    title: 'Remove Location & EXIF Data From Photos, No Upload',
    steps: [
      'Choose a JPEG, PNG, WebP or PDF file of up to 100 MB.',
      'Look at the hidden data the tool finds, such as location, dates, camera or author.',
      'Choose Remove hidden data, then download the clean file. The original does not change.',
    ],
    faq: [
      ['Can a photo show where I live?', 'Yes. If your camera saves the location, a photo taken at home can contain its coordinates. Some apps remove them when you share a photo, but others do not. This tool warns you if it finds location data.'],
      ['Does removing EXIF data lower the quality?', 'No. The picture data is copied exactly and is not saved again. The rotation setting and color information stay, so the photo looks right, but extras such as HDR data are removed.'],
      ['Does it work with PDFs, HEIC photos and videos?', 'It works with PDFs, but comments, form entries and attachments stay in them. HEIC photos are not supported yet. For videos, use the Video Converter, which leaves out the location.'],
    ],
  },
  'web-toolkit': {
    title: 'Free CSS Loaders, Progress Bars & Button Effects',
    steps: [
      'Choose a type of effect, such as Loaders or Progress bars.',
      'Change the color, size and speed. The previews update as you go.',
      'Choose Copy code and paste it into your page, or open Show HTML and CSS to copy them separately.',
    ],
    faq: [
      ['Can I use the code on my own or a client’s website?', 'Yes, for free and without credit, including in commercial projects. You can also change and share it. It comes as is, with no guarantees. This covers only the HTML and CSS this tool gives you.'],
      ['Do I need JavaScript or a library?', 'Not for the animations, which use only HTML and CSS. To show real progress, your own code needs to update --value and aria-valuenow. The circle’s number also needs to be updated. Buttons and switches need your own code to do something when they are used.'],
      ['Can I use an effect more than once on a page?', 'Yes. Add its CSS once and repeat the HTML. To give one copy another color, add --color to its style, such as style="--color: blue". If it already has a style, add it there. For buttons and checkboxes, also check that --text is easy to read on the new color.'],
      ['Which browsers do the effects need?', 'They use modern CSS, such as color-mix(), so very old browsers can show some effects incorrectly. Check your page in the browsers your visitors use.'],
    ],
  },
  'file-transfer': {
    title: 'Share Files by Link: Free and Encrypted',
    steps: [
      'Choose Upload and get a link, then choose a file of up to 100 MB.',
      'Copy your link and send it. It works for 7 days, even after you close this page.',
      'For files up to 2 GB, choose Send directly instead, and keep the page open until the file is saved.',
    ],
    faq: [
      ['Can the site see my files?', 'No. Your browser encrypts each file and its name before uploading it, with a key that is only in the link. We and Vercel, which stores the files, can’t open them.'],
      ['How long are files kept?', 'Uploaded files are deleted after 7 days. You can delete them sooner from this page, on the device you uploaded them from. Files sent directly are never stored.'],
      ['Why can’t I upload right now?', 'The free storage is small, so uploads pause when it’s full or after many uploads in one day. Downloads can also pause after a lot of use in a month. Try again later, or use Send directly.'],
      ['What if someone shares something harmful?', 'Use Report this file on the download page. Files with several reports are blocked until they’re checked. This site can’t check files for viruses, so only open files from people you trust.'],
      ['Can I scan a file for viruses?', 'When scanning is available, you can choose to scan a downloaded file of up to 4 MB with VirusTotal. This uploads the file to VirusTotal, which keeps it and can share it, so don’t scan private files. The whole site can only do a few scans a minute, and a clean result doesn’t prove a file is safe.'],
    ],
  },
}

export default help

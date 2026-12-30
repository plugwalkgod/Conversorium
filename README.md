<p align="center">
  <img src="docs/banners/conversorium.svg" alt="Conversorium" width="100%">
</p>

<p align="center">
  <a href="https://conversorium.vercel.app"><b>Open Conversorium →</b></a>
</p>

Conversorium is a website for converting and editing files: books, documents, images, audio, video and stickers. It is available in English and Spanish.

All the work happens in your browser. Files are never uploaded to a server, so you can use it with private documents. There is no sign-up, no watermark and no limit on the number of files.

The best way to judge it is to try it with one of your own files.

---

<img src="docs/banners/epub-pdf.svg" alt="EPUB ⇄ PDF" width="100%">

### EPUB ⇄ PDF

- **EPUB → PDF.** Keeps the cover, title, author, chapters, lists, quotes and images (JPG, PNG and WebP). You can choose the page size (A4, A5 or Letter) and the font size. Several books can be converted at once.
- **PDF → EPUB.** Extracts the text, detects the headings and builds a book with chapters and a table of contents, ready for an e-reader.

Scanned PDFs (photos of pages) have no text to extract.

---

<img src="docs/banners/pdf-word.svg" alt="PDF ⇄ Word" width="100%">

### PDF ⇄ Word

- **PDF → Word (.docx).** Turns the text into an editable document, with heading styles and paragraphs, and keeps the page breaks if you ask it to.
- **Word → PDF.** Converts .docx files with headings, lists, quotes and images, and numbers the pages.

Content and structure are kept; the exact layout (columns or specific fonts) may change.

---

<img src="docs/banners/webp.svg" alt="WebP ⇄ PNG, JPG" width="100%">

### WebP ⇄ PNG, JPG

- **WebP → PNG or JPG**, and **animated WebP → video**.
- **PNG or JPG → WebP**, with four quality levels to save space without losing sharpness.

---

<img src="docs/banners/audio-video.svg" alt="Audio & video" width="100%">

### Audio & video

- Extract the audio of a video as **MP3** (128, 192 or 320 kbps) or **WAV**.
- **Audio editor** with the waveform in view. Drag to select a section, adjust its edges with handles and remove it; the rest is joined automatically. Removed sections stay marked and can be restored.
- Fade in and fade out, and an option to **merge several audio files** into one.
- Convert video to **MP4** (H.264 and AAC) with ffmpeg, without waiting for the whole video to play.

---

<img src="docs/banners/subtitles.svg" alt="Subtitles" width="100%">

### Subtitles

- **Transcription** of audio and video with Whisper, in 20 languages, with automatic language detection and optional translation to English.
- **12 caption templates** (karaoke, highlighted word, one word at a time, news…), with adjustable size, position, colors and words per block.
- **Editor** to correct the text and the timing, and to split, join or delete lines. An existing .srt or .vtt can be imported.
- Export as **SRT**, **VTT**, **TXT** or as a **video with the captions burned in**. Audio files become a vertical, square or horizontal video.

The first time, the chosen model is downloaded (up to several hundred MB). Noisy recordings need a review of the text.

---

<img src="docs/banners/remove-background.svg" alt="Remove background" width="100%">

### Remove background

- Removes the background of a photo with AI that runs in your own browser.
- **Before / after slider**: drag a line across the image to compare.
- **Live adjustments**: threshold, edge hardness, expand or shrink, and feathering.
- **By color**: pick the background color with an eyedropper (for example, the black of a night photo) and set the tolerance. It can be combined with the AI.
- Download as a transparent PNG, or with a white, black or custom background, at the original resolution.

The first time, the model is downloaded (about 45 MB). After that it runs without waiting.

---

<img src="docs/banners/stickers.svg" alt="WhatsApp stickers" width="100%">

### WhatsApp stickers

- Turns images into **512 × 512** stickers under **100 KB**, the format WhatsApp requires.
- Options: remove the background, fit (whole image or fill), shape (original, rounded or circle) and white outline.
- Download the stickers one by one or as a **.zip pack** of up to 30, with icon, name and author.

---

<img src="docs/banners/download-url.svg" alt="Download from URL" width="100%">

### Download from URL (optional)

Downloads video or audio from YouTube and other sites with [yt-dlp](https://github.com/yt-dlp/yt-dlp). yt-dlp cannot run inside a browser, so this tool uses a small server that runs on your computer (`server.py`). It is disabled by default on the public site.

```bash
# Requirements: Python 3, ffmpeg and yt-dlp
pip install -U yt-dlp
python server.py
```

Only download your own content, free content or content you have permission for, and respect each site's terms.

---

## How it is built

- [Next.js](https://nextjs.org) and [Tailwind CSS](https://tailwindcss.com), deployed on [Vercel](https://vercel.com).
- In-browser conversions with [JSZip](https://stuk.github.io/jszip/), [jsPDF](https://github.com/parallax/jsPDF), [pdf.js](https://mozilla.github.io/pdf.js/), [mammoth.js](https://github.com/mwilliamson/mammoth.js), [lamejs](https://github.com/zhuker/lamejs) and [ffmpeg.wasm](https://ffmpegwasm.netlify.app).
- Transcription with [Whisper](https://github.com/openai/whisper) through Transformers.js, and video export with [Mediabunny](https://mediabunny.dev).
- Background removal with [Transformers.js](https://huggingface.co/docs/transformers.js) and the [RMBG-1.4](https://huggingface.co/briaai/RMBG-1.4) model.
- English and Spanish interface. The language is chosen from the options menu and remembered in a cookie.
- Password-protected admin panel, with the settings stored in Vercel Blob. From there you can show or hide tools and change the texts (in both languages) and images of the home page.

### Run it on your computer

```bash
git clone https://github.com/plugwalkgod/Conversorium.git
cd Conversorium
npm install
npm run dev
```

To use the admin panel, set the `ADMIN_PASSWORD` and `BLOB_READ_WRITE_TOKEN` environment variables. The conversion tools work without them.

## License

Conversorium's code is released under the [MIT License](LICENSE): you can use, modify and distribute it freely, including in commercial projects, as long as you keep the copyright notice.

The libraries and models loaded from external sources have their own licenses. In particular, the **RMBG-1.4** model only allows free non-commercial use. To use background removal commercially, replace it with an openly licensed model or obtain a license from [BRIA AI](https://bria.ai).

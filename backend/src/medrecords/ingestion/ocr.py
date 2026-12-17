"""OCR for the parts of a PDF page that are pictures.

Approach:
- Keep the PDF's own text layer (it is exact) and OCR only the area covered by images.
  Tiny images such as logos and stamps are ignored.
- All significant images on a page are covered by one box, so scans saved as many thin
  strips are read in one go instead of being cut into pieces.
- If the text layer already has text inside the picture's area, the picture has been
  transcribed already (a searchable scan with a hidden text layer, or a watermark behind
  typed text), so it is not OCR'd again. This stops text being read twice.
- Otherwise, any typed letters overlapping the picture (a caption, say) are painted over
  in white before OCR, so OCR reads only what the text layer doesn't already have.
- Before OCR, Tesseract checks which way the picture faces and it is turned upright,
  so sideways or upside-down scans can be read.
- OCR lines with no letters or digits at all (stray dashes, specks) are dropped.

Known limit, accepted on purpose: a picture that sits behind typed text AND holds extra
content of its own is treated as already transcribed, so that extra content is missed.
"""

import pytesseract
from pdfplumber.page import Page
from PIL import Image

# Images smaller than this share of the page are ignored (logos, stamps, signatures).
MIN_IMAGE_AREA_SHARE = 0.01
# Resolution used when turning part of a page into a picture for OCR.
RENDER_DPI = 300
# "--psm 6" tells Tesseract to read the area as one block, line by line. Without it,
# Tesseract reads each table column separately and the rows fall apart.
TESSERACT_CONFIG = "--psm 6"
# Extra space (in PDF points) painted around each typed letter, so no edges are left behind.
MASK_PADDING = 1.0
# How sure Tesseract must be about a page's direction before we rotate it.
MIN_ORIENTATION_CONFIDENCE = 2.0
# If the text layer has at least this many characters inside a picture's area,
# the picture counts as already transcribed and is not OCR'd.
MIN_TEXT_CHARS_IN_PICTURE = 20

# A rectangle on the page: (left, top, right, bottom), measured from the top-left corner.
Box = tuple[float, float, float, float]


def significant_images(pdf_page: Page) -> list[dict]:
    """Images on the page that are big enough to matter."""
    page_area = pdf_page.width * pdf_page.height
    keep = []
    for img in pdf_page.images:
        share = (img["width"] * img["height"]) / page_area
        if share >= MIN_IMAGE_AREA_SHARE:
            keep.append(img)
    return keep


def box_around(images: list[dict]) -> Box:
    """One rectangle that covers all the given images."""
    x0 = min(img["x0"] for img in images)
    top = min(img["top"] for img in images)
    x1 = max(img["x1"] for img in images)
    bottom = max(img["bottom"] for img in images)
    return (x0, top, x1, bottom)


def clip_to_page(box: Box, pdf_page: Page) -> Box:
    """Trim a box so it stays inside the page. Images can stick out past the edge."""
    page_x0, page_top, page_x1, page_bottom = pdf_page.bbox
    x0, top, x1, bottom = box
    return (
        max(x0, page_x0),
        max(top, page_top),
        min(x1, page_x1),
        min(bottom, page_bottom),
    )


def already_transcribed(pdf_page: Page, box: Box) -> bool:
    """True if the text layer already holds text inside this area of the page."""
    region = pdf_page.crop(clip_to_page(box, pdf_page))
    letters = [char for char in region.chars if char["text"].strip()]
    return len(letters) >= MIN_TEXT_CHARS_IN_PICTURE


def render_without_text_layer(pdf_page: Page, box: Box) -> Image.Image:
    """Draw one area of the page as a picture, with the typed letters painted over in white.

    The text layer already gives us those letters exactly, so OCR should only see
    what is left: the content that exists only in the picture.
    """
    region = pdf_page.crop(box)
    page_image = region.to_image(resolution=RENDER_DPI)
    letter_boxes = [
        (
            char["x0"] - MASK_PADDING,
            char["top"] - MASK_PADDING,
            char["x1"] + MASK_PADDING,
            char["bottom"] + MASK_PADDING,
        )
        for char in region.chars
    ]
    if letter_boxes:
        white = (255, 255, 255)
        page_image.draw_rects(letter_boxes, fill=white, stroke=white, stroke_width=0)
    return page_image.annotated


def turn_upright(picture: Image.Image) -> Image.Image:
    """Rotate a picture so its text reads normally, if Tesseract is sure it's turned."""
    try:
        osd = pytesseract.image_to_osd(picture, output_type=pytesseract.Output.DICT)
    except pytesseract.TesseractError:
        # Too little text to tell which way it faces (or no orientation data): leave as is.
        return picture
    degrees = osd["rotate"]
    if degrees == 0 or osd["orientation_conf"] < MIN_ORIENTATION_CONFIDENCE:
        return picture
    # Tesseract says how far to turn clockwise; Pillow turns anticlockwise, hence the minus.
    return picture.rotate(-degrees, expand=True, fillcolor="white")


def drop_empty_lines(text: str) -> str:
    """Keep only lines that contain at least one letter or digit."""
    lines = [line.strip() for line in text.splitlines()]
    return "\n".join(line for line in lines if any(ch.isalnum() for ch in line))


def ocr_region(pdf_page: Page, box: Box) -> str:
    """Read one area of the page with Tesseract, skipping text the text layer already has."""
    safe_box = clip_to_page(box, pdf_page)
    picture = turn_upright(render_without_text_layer(pdf_page, safe_box))
    return drop_empty_lines(pytesseract.image_to_string(picture, config=TESSERACT_CONFIG))

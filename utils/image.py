from PIL import Image, ImageDraw, ImageFont


def create_image(text:str) -> Image:

    # Define the font properties
    font = ImageFont.truetype("DejaVuSans.ttf", 40)  # You may need to adjust the path to the font

    # Calculate the width and height of the text to be added
    draw = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    _, _, tw, th = draw.textbbox((0, 0), text, font=font,)

    # Create an image with RGB mode and white background, bigger if the text does not fit
    width, height = max(600, int(tw) + 20), max(100, int(th) + 10)
    image = Image.new("RGB", (width, height), "white")
    draw = ImageDraw.Draw(image)

    # Calculate the X, Y position of the text
    x = (width - tw) / 2
    y = (height - th) / 2

    # Add text to image
    draw.text((x, y), text, font=font, fill =(0, 0, 0))

    return image

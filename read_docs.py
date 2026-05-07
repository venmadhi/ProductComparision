import zipfile
import re

def extract_text_from_docx(docx_path):
    try:
        with zipfile.ZipFile(docx_path) as docx:
            xml_content = docx.read('word/document.xml').decode('utf-8')
            # remove XML tags
            text = re.sub(r'<[^>]+>', ' ', xml_content)
            # collapse spaces
            text = re.sub(r'\s+', ' ', text)
            print(text.strip())
    except Exception as e:
        print(f"Error: {e}")

extract_text_from_docx(r"C:\Users\venmadhi\Product-recomentation-final\Rest API_pdf (1).docx")

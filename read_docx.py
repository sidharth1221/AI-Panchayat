import zipfile
import xml.etree.ElementTree as ET

def read_docx(file_path):
    try:
        with zipfile.ZipFile(file_path) as docx:
            xml_content = docx.read('word/document.xml')
            tree = ET.fromstring(xml_content)
            
            # XML namespaces
            namespaces = {
                'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
            }
            
            text = []
            for paragraph in tree.findall('.//w:p', namespaces):
                para_text = []
                for node in paragraph.findall('.//w:t', namespaces):
                    if node.text:
                        para_text.append(node.text)
                if para_text:
                    text.append(''.join(para_text))
            
            return '\n'.join(text)
    except Exception as e:
        return f"Error reading docx: {e}"

if __name__ == "__main__":
    print(read_docx("AI Panchayat.docx"))

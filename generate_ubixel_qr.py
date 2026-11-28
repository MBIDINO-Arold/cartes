import json
import os
import re
import unicodedata
import qrcode

def creer_slug(nom: str) -> str:
    """Transforme 'Jean Dupont' en 'jean-dupont' pour l'URL et le fichier JSON."""
    texte = unicodedata.normalize("NFKD", nom).encode("ascii", "ignore").decode("ascii")
    texte = re.sub(r"[^\w\s-]", "", texte.lower())
    return re.sub(r"[-\s]+", "-", texte).strip("-")

def generer_carte_collaborateur(collaborateur: dict, url_base_site: str):
    os.makedirs("data", exist_ok=True)
    os.makedirs("qrcodes", exist_ok=True)

    card_id = collaborateur.get("id") or creer_slug(collaborateur["name"])

    # 1. Création du fichier JSON lu par app.js
    fiche_json = {
        "company": "UBIXEL",
        "tagline": "L'innovation sans limites",
        "website": "https://www.ubixel.com",
        "logo": "assets/logo.png",
        "name": collaborateur["name"],
        "title_fr": collaborateur["title_fr"],
        "title_en": collaborateur["title_en"],
        "location": collaborateur["location"],
        "phone": collaborateur["phone"],
        "whatsapp": collaborateur.get("whatsapp", collaborateur["phone"]),
        "email": collaborateur["email"],
        "socials": {
            "linkedin": "https://www.linkedin.com/company/ubixel/",
            "tiktok": "https://www.tiktok.com/@ubixel.isl",
            "facebook": "https://www.facebook.com/share/18pHCpcwpT/?mibextid=wwXIfr",
            "instagram": "https://www.instagram.com/ubixel?avpt=dTVncmEzNXhremF4&utm_source=qr",
            "x": "https://x.com/ubixelisl?s=11"
        }
    }

    chemin_json = os.path.join("data", f"{card_id}.json")
    with open(chemin_json, "w", encoding="utf-8") as f:
        json.dump(fiche_json, f, ensure_ascii=False, indent=2)

    # 2. Génération de l'URL complète et du QR Code #6365FF
    url_finale = f"{url_base_site.rstrip('/')}/?card={card_id}"

    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,  # Haute résistance aux rayures
        box_size=14,
        border=3,
    )
    qr.add_data(url_finale)
    qr.make(fit=True)

    img = qr.make_image(fill_color="#6365FF", back_color="#FFFFFF").convert("RGB")
    chemin_qr = os.path.join("qrcodes", f"qr_{card_id}.png")
    img.save(chemin_qr, dpi=(300, 300))

    print(f"[OK] Collaborateur : {collaborateur['name']}")
    print(f"     -> JSON créé  : {chemin_json}")
    print(f"     -> QR généré  : {chemin_qr}")
    print(f"     -> URL cible  : {url_finale}\n")

if __name__ == "__main__":
    # Remplacez par l'URL gratuite obtenue sur GitHub Pages / Netlify / Cloudflare Pages
    URL_HEBERGEMENT_GRATUIT = "https://mbidino-arold.github.io/cartes"

    equipe = [
        {
            "name": "MBIDINO Serge Jr.",
            "title_fr": "Directeur Général",
            "title_en": "Chief Executive Officer",
            "location": "Nkolbisson, Yaoundé - Cameroun",
            "phone": "+237698365273",
            "whatsapp": "237698365273",
            "email": "dg@ubixel.com"

        },
        # Ajoutez ici les autres membres de l'équipe UBIXEL :
        {
            "name": "AZENG Chelsea",
            "title_fr": "Assistante De Direction Générale",
            "title_en": "Executive Assistant",
            "location": "Nkolbisson, Yaoundé - Cameroun",
            "phone": "+23741726613",
            "whatsapp": "23741726613",
            "email": "assist-dg@ubixel.com"
        },

        {
            "name": "BALALE Benel",
            "title_fr": "Directeur Général Adjoint",
            "title_en": "Deputy Chief Executive Officer",
            "location": "Nkolbisson, Yaoundé - Cameroun",
            "phone": "+237696809358",
            "whatsapp": "237696809358",
            "email": "dga@ubixel.com"
        },

        {
            "name": "NDOUBENA ulrich",
            "title_fr": "Directeur Commercial & Partenariats",
            "title_en": "Commercial & Partnerships Director",
            "location": "Nkolbisson, Yaoundé - Cameroun",
            "phone": "+237693489409",
            "whatsapp": "237693489409",
            "email": "dcp@ubixel.com"
        }
    ]

    for membre in equipe:
        generer_carte_collaborateur(membre, URL_HEBERGEMENT_GRATUIT)

/* ============================================================================
   TARIFS-DATA.JS
   Données de la grille tarifaire BBRS Morphix IT Solutions (Profil junior)
   Modifiable directement depuis le bouton « Modifier les tarifs » sur la page.
   ============================================================================ */

window.DEFAULT_TARIFS_DATA = {
  updatedAt: "2026-12-03",
  tables: [
    {
      id: "distance",
      mode: "À distance",
      titre: "Intervention à distance",
      sousTitre: "Je prends la main sur votre appareil depuis chez moi, sans aucun déplacement.",
      note: "",
      conditions: [
        "Vous disposez d'une connexion Internet sur votre appareil.",
        "Vous autorisez la prise en main à distance pendant l'intervention."
      ],
      lignes: [
        {
          prestation: "Installation de logiciels",
          description: "Installation et configuration de vos applications à distance",
          tarif: "De 3 000 à 7 000 FCFA"
        },
        {
          prestation: "Assistance Linux",
          description: "Diagnostic et résolution de problèmes sous Linux",
          tarif: "De 5 000 à 12 000 FCFA"
        },
        {
          prestation: "Administration Windows Server",
          description: "Gestion des utilisateurs, groupes et stratégies GPO",
          tarif: "De 10 000 à 20 000 FCFA"
        },
        {
          prestation: "Sauvegarde de Windows Server",
          description: "Mise en place et vérification de la sauvegarde Windows Server",
          tarif: "De 10 000 à 20 000 FCFA"
        },
        {
          prestation: "Configuration du pare-feu (pfSense)",
          description: "Paramétrage des règles de filtrage et protection sur pare-feu pfSense",
          tarif: "De 10 000 à 20 000 FCFA"
        },
        {
          prestation: "Diagnostic réseau",
          description: "Analyse des problèmes de connexion, IP, DNS et DHCP",
          tarif: "De 5 000 à 10 000 FCFA"
        },
        {
          prestation: "Configuration VPN",
          description: "Assistance à la configuration d'un VPN existant",
          tarif: "De 10 000 à 20 000 FCFA"
        },
        {
          prestation: "Supervision informatique",
          description: "Installation et configuration de Zabbix, Wazuh ou Splunk sur un serveur accessible",
          tarif: "De 15 000 à 30 000 FCFA"
        }
      ]
    },
    {
      id: "site",
      mode: "Sur site à Dakar",
      titre: "Intervention sur site",
      sousTitre: "Les prestations réalisées directement dans vos locaux ou à domicile à Dakar.",
      note: "Les frais de déplacement peuvent être ajoutés selon la distance, toujours annoncés à l'avance.",
      conditions: [],
      lignes: [
        {
          prestation: "Installation Windows",
          description: "Installation et configuration complète du système",
          tarif: "De 10 000 à 15 000 FCFA"
        },
        {
          prestation: "Installation Linux",
          description: "Installation et configuration du système Linux",
          tarif: "De 10 000 à 15 000 FCFA"
        },
        {
          prestation: "Installation de pilotes",
          description: "Configuration des pilotes sur vos postes de travail",
          tarif: "De 3 000 à 5 000 FCFA"
        },
        {
          prestation: "Configuration du pare-feu (pfSense)",
          description: "Installation et configuration du pare-feu pfSense sur site",
          tarif: "De 15 000 à 25 000 FCFA"
        },
        {
          prestation: "Installation réseau local",
          description: "Configuration et raccordement de vos équipements réseau",
          tarif: "À partir de 15 000 FCFA"
        },
        {
          prestation: "Assistance au câblage réseau",
          description: "Participation en tant qu'assistante à la mise en place et au rangement du câblage",
          tarif: "De 5 000 à 10 000 FCFA"
        }
      ]
    },
    {
      id: "international",
      mode: "À distance international",
      titre: "Clients internationaux",
      sousTitre: "Support informatique à distance pour les clients situés hors du Sénégal.",
      note: "",
      conditions: [],
      lignes: [
        {
          prestation: "Support informatique à distance",
          description: "Installation, configuration et assistance en français",
          tarif: "De 8 à 12 $ par heure"
        }
      ]
    }
  ],
  forfaits: [
    {
      nom: "Standard",
      sousTitre: "Pour les petites structures jusqu'à 3 postes",
      prix: "30 000",
      unite: "FCFA par mois",
      badge: "",
      star: false,
      avantages: [
        "Assistance et suivi logiciel",
        "4 interventions par mois",
        "Jusqu'à 3 ordinateurs",
        "Du lundi au vendredi de 8h à 18h"
      ]
    },
    {
      nom: "Business",
      sousTitre: "Pour les entreprises voulant un suivi prioritaire",
      prix: "50 000",
      unite: "FCFA par mois",
      badge: "Formule conseillée",
      star: true,
      avantages: [
        "Assistance prioritaire",
        "Suivi régulier de votre parc informatique",
        "8 interventions par mois",
        "Jusqu'à 10 ordinateurs",
        "Du lundi au samedi de 8h à 18h"
      ]
    },
    {
      nom: "Sur Mesure",
      sousTitre: "Pour les parcs de plus de 10 ordinateurs et serveurs",
      prix: "Sur devis",
      unite: "personnalisé",
      badge: "Grand parc",
      star: false,
      avantages: [
        "Plus de 10 ordinateurs",
        "Suivi des serveurs et de la supervision",
        "Interventions sur place et à distance",
        "Formule adaptée à vos besoins"
      ]
    }
  ]
};

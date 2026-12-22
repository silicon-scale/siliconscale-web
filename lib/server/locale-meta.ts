import type { Locale } from "./locales.js"

/**
 * Page titles and descriptions for each translated page, used by the edge
 * middleware for /te/… responses. Generated from src/i18n/locales/*.json: when
 * a title changes there, regenerate this file rather than editing it by hand.
 */
export const LOCALE_META: Record<Locale, Record<string, { title: string; description: string }>> = {
  te: {
    "/": {
      "title": "SiliconScale Tech | Headless Shopify, ప్లాట్‌ఫామ్‌లు & AI ఏజెంట్లు",
      "description": "భారతదేశంలో కామర్స్ ఇంజినీరింగ్ స్టూడియో, రిజిస్టర్డ్ Shopify Partner. అమ్మకాల కోసం నిర్మించిన Headless Shopify స్టోర్లు, కస్టమ్ ప్లాట్‌ఫామ్‌లు, AI ఏజెంట్లు."
    },
    "/services": {
      "title": "Shopify & Headless కామర్స్ డెవలప్‌మెంట్ | SiliconScale",
      "description": "భారతదేశం, విదేశాల్లోని D2C బ్రాండ్ల కోసం Headless Shopify స్టోర్లు, Shopify నిర్మాణాలు, కస్టమ్ వెబ్ ప్లాట్‌ఫామ్‌లు, WhatsApp AI ఏజెంట్లు. మా లైవ్ స్టోర్లలో సందర్శకుల్లో 14–17% కొంటున్నారు."
    },
    "/services/shopify-development": {
      "title": "భారతదేశంలో Shopify డెవలప్‌మెంట్ కంపెనీ | SiliconScale",
      "description": "UPI, COD, Razorpayతో Shopify, headless స్టోర్లు నిర్మించే భారతదేశంలోని రిజిస్టర్డ్ Shopify Partner. మా లైవ్ స్టోర్లలో సందర్శకుల్లో 14–17% కొంటున్నారు."
    },
    "/services/headless-shopify": {
      "title": "భారతదేశంలో Headless Shopify డెవలప్‌మెంట్ | SiliconScale",
      "description": "Shopify చెక్అవుట్, ఇన్వెంటరీ, అడ్మిన్‌పై కస్టమ్ React స్టోర్‌ఫ్రంట్‌లు, UPI, COD, Razorpayతో. మా headless స్టోర్లలో సందర్శకుల్లో 14–17% కొంటున్నారు."
    },
    "/services/store-ops": {
      "title": "భారతదేశంలో Shopify మెయింటెనెన్స్, నెలకు ₹2,999 నుంచి | SiliconScale",
      "description": "భారతదేశంలో నెలకు ₹2,999 నుంచి Shopify మెయింటెనెన్స్: హోస్టింగ్, బ్యాకప్‌లు, అప్‌టైమ్ తనిఖీలు, అప్‌డేట్లు, సమస్యల పరిష్కారం, కొత్త ఆఫర్లు, వేగం, SEO నిర్వహణ, నెలవారీ రిపోర్ట్."
    },
    "/whatsapp-agent": {
      "title": "WhatsApp ఆర్డరింగ్ ఏజెంట్: లైవ్ డెమో | SiliconScale",
      "description": "డెమో Shopify స్టోర్‌పై మా WhatsApp ఆర్డరింగ్ ఏజెంట్‌తో చాట్ చేయండి: కేటలాగ్, ఫోటోలు, లైవ్ స్టాక్, Razorpay పేమెంట్, ఆర్డర్ స్టేటస్, తెలుగులో కూడా."
    },
    "/work": {
      "title": "Shopify & కామర్స్ కేస్ స్టడీలు | SiliconScale",
      "description": "మేం నిర్మించిన లైవ్ స్టోర్లు, ప్లాట్‌ఫామ్‌లు: Plaam (₹12.8 లక్షలకు పైగా అమ్మకాలు, సందర్శకుల్లో సుమారు 17% కొంటున్నారు), Lavvi, Siri Bridal Bangles, WorkMitra."
    },
    "/about": {
      "title": "SiliconScale Tech గురించి — కామర్స్ ఇంజినీరింగ్ స్టూడియో",
      "description": "భారతదేశంలోని నెల్లూరుకు చెందిన రిజిస్టర్డ్ Shopify Partner. మీ స్టోర్లు, ప్లాట్‌ఫామ్‌లు, AI ఏజెంట్లను నిర్మించే వాళ్లతోనే మీరు నేరుగా పని చేస్తారు."
    },
    "/team": {
      "title": "Pavan Sohith, ఫౌండర్ & CEO — SiliconScale టీమ్",
      "description": "SiliconScale Tech ఫౌండర్ & CEO Pavan Sohithను, మీ వ్యాపారం నడిచే సిస్టమ్‌లను డిజైన్ చేసి, లైవ్ చేసి, బాధ్యత తీసుకునే టీమ్‌ను కలవండి."
    },
    "/contact": {
      "title": "SiliconScaleను సంప్రదించండి — Shopify లేదా ప్లాట్‌ఫామ్ ప్రాజెక్ట్ మొదలుపెట్టండి",
      "description": "మీరు ఏం నిర్మిస్తున్నారో చెప్పండి. అది మాకు సరిపోతుందో లేదో నిజాయితీగా చెబుతాం. సరిపోతే, పనిని ఎలా చేపడతామో కూడా చెబుతాం."
    }
  },
}

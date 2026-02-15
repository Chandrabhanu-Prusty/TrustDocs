/**
 * Generate fallback summaries when LLM fails
 * Follows "Rule of 3": 3 key capabilities, 1 clear warning, 3 next steps
 * @param {string} language - Language code
 * @returns {Object} Fallback summary structure with cognitive accessibility fields
 */
export function getFallbackSummary(language = 'en') {
  const summaries = {
    en: {
      introduction: "Your document has been uploaded and is ready for questions.",
      keyPoints: [
        { text: "Ask questions about any part of the document", impact: "info", visualAnchor: "document" },
        { text: "All answers will include quotes from the document", impact: "info", visualAnchor: "document" },
        { text: "You can ask in simple language or Hinglish", impact: "info", visualAnchor: "document" }
      ],
      warnings: [
        { text: "Read the full document carefully before signing", impact: "warning", visualAnchor: "alert" }
      ],
      nextSteps: [
        { text: "Ask questions about anything you don't understand", impact: "action", visualAnchor: "document" },
        { text: "Focus on obligations, costs, and deadlines", impact: "action", visualAnchor: "wallet" },
        { text: "Request explanations of difficult terms", impact: "action", visualAnchor: "document" }
      ],
      keyNumbers: [],
      glossary: [],
      evidenceQuote: ""
    },
    hi: {
      introduction: "Aapka document upload ho gaya hai. Ab aap koi bhi sawal pooch sakte hain.",
      keyPoints: [
        { text: "Document ke baare mein kuch bhi pooch sakte hain", impact: "info", visualAnchor: "document" },
        { text: "Saare answers mein document se quotes milenge", impact: "info", visualAnchor: "document" },
        { text: "Aap simple language mein pooch sakte hain", impact: "info", visualAnchor: "document" }
      ],
      warnings: [
        { text: "Sign karne se pehle pura document dhyan se padhiye", impact: "warning", visualAnchor: "alert" }
      ],
      nextSteps: [
        { text: "Jo samajh na aaye uske baare mein sawal poochiye", impact: "action", visualAnchor: "document" },
        { text: "Zimmedari, kharcha aur deadlines ke baare mein focus kariye", impact: "action", visualAnchor: "wallet" },
        { text: "Mushkil shabdon ki explanation maangiye", impact: "action", visualAnchor: "document" }
      ],
      keyNumbers: [],
      glossary: [],
      evidenceQuote: ""
    },
    ta: {
      introduction: "உங்கள் ஆவணம் பதிவேற்றப்பட்டது. இப்போது கேள்விகள் கேளுங்கள்.",
      keyPoints: [
        { text: "ஆவணத்தைப் பற்றி எதுவும் கேளுங்கள்", impact: "info", visualAnchor: "document" },
        { text: "எல்லா பதில்களிலும் ஆவணத்திலிருந்து மேற்கோள்கள்", impact: "info", visualAnchor: "document" },
        { text: "எளிய மொழியில் கேளுங்கள்", impact: "info", visualAnchor: "document" }
      ],
      warnings: [
        { text: "கையொப்பமிடுவதற்கு முன் முழு ஆவணத்தையும் படியுங்கள்", impact: "warning", visualAnchor: "alert" }
      ],
      nextSteps: [
        { text: "புரியாதவற்றைப் பற்றி கேள்விகள் கேளுங்கள்", impact: "action", visualAnchor: "document" },
        { text: "கடமைகள், செலவுகள், காலக்கெடுக்களில் கவனம் செலுத்துங்கள்", impact: "action", visualAnchor: "wallet" },
        { text: "கடினமான சொற்களின் விளக்கம் கேளுங்கள்", impact: "action", visualAnchor: "document" }
      ],
      keyNumbers: [],
      glossary: [],
      evidenceQuote: ""
    }
  };

  return summaries[language] || summaries.en;
}
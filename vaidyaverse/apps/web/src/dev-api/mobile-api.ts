/**
 * Local development mock for the /api/mobile/* endpoints.
 * In production these are served by Firebase Cloud Functions.
 *
 * Data shape must match PlatformPost.fromJson() in platform_api.dart.
 */

export interface MockPost {
  id: string;
  authorId: string;
  authorName: string;
  authorIsVerified: boolean;
  caseTitle: string;
  category: string;
  symptoms: string;
  possibleCause: string;
  ayurvedicExplanation: string;
  doshaInvolvement: string;
  treatmentPrinciple: string;
  medicineCategory: string;
  dietLifestyle: string;
  createdAt: string;
}

export const mockPosts: MockPost[] = [
  {
    id: 'post-001',
    authorId: 'doctor-001',
    authorName: 'Dr. Priya Sharma',
    authorIsVerified: true,
    caseTitle: 'Chronic Migraine with Pitta-Vata Imbalance',
    category: 'Neurology',
    symptoms:
      'Recurring severe headaches (3–4 times/week), photophobia, nausea, irritability, burning sensation in eyes, disturbed sleep.',
    possibleCause:
      'Elevated Pitta and aggravated Vata due to irregular meal timings, excessive screen exposure, and suppressed emotions.',
    ayurvedicExplanation:
      'In Ayurveda, Shirahshoola (headache) of this nature is classified under Ardhavabhedaka — a condition rooted in Pitta-Vata vitiation affecting the Shiras (head region). Excess Pitta generates heat and inflammation in the nervous channels (Majjavaha Srotas), while aggravated Vata causes irregular pulsation and pain.',
    doshaInvolvement: 'Pitta (primary), Vata (secondary)',
    treatmentPrinciple:
      'Pitta shamana (pacifying), Vata anulomana (regulating), Shiro-shodhana (head purification), and Nasya karma.',
    medicineCategory: 'Shirashoolari Vati, Brahmi Ghrita, Shatavari Churna, Ashwagandha',
    dietLifestyle:
      'Avoid spicy, sour, and fermented foods. Eat at fixed times. Limit screen time to under 2 hours/day. Practice Sheetali pranayama. Abhyanga (oil massage) with Chandanadi oil on forehead and feet before sleep.',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'post-002',
    authorId: 'doctor-002',
    authorName: 'Dr. Arjun Menon',
    authorIsVerified: true,
    caseTitle: 'Type-2 Diabetes Management with Kapha Imbalance',
    category: 'Endocrinology',
    symptoms:
      'Excessive thirst, frequent urination, fatigue, slow wound healing, weight gain around abdomen, low energy in morning.',
    possibleCause:
      'Kapha dosha vitiation due to sedentary lifestyle, excessive sweet and heavy food intake, and genetic predisposition (Prameha).',
    ayurvedicExplanation:
      'Madhumeha (Diabetes Mellitus Type 2) is described as a Kapha-dominant Prameha in Charaka Samhita. Excess Kapha obstructs the Mutravaha Srotas (urinary channels), impairing glucose metabolism. Ama (metabolic toxins) accumulation further disrupts the Agni (digestive fire).',
    doshaInvolvement: 'Kapha (primary), Pitta (secondary — affecting Pachak Agni)',
    treatmentPrinciple:
      'Kapha shamana, Ama pachana (toxin digestion), Medohara (lipid reduction), and Mutral (diuretic) therapies.',
    medicineCategory:
      'Gurmar (Gymnema sylvestre), Vijayasar, Karela (Bitter Melon) capsules, Triphala',
    dietLifestyle:
      'Avoid white rice, sugar, and dairy. Prefer barley, millet, and bitter vegetables. Walk 45 minutes daily after dinner. Practice Surya Namaskar and Kapalabhati. Avoid daytime sleep.',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'post-003',
    authorId: 'doctor-003',
    authorName: 'Dr. Kavitha Rajan',
    authorIsVerified: false,
    caseTitle: 'Eczema (Vicharchika) — Vata-Pitta Skin Condition',
    category: 'Dermatology',
    symptoms:
      'Dry, itchy, inflamed skin patches on arms and back of knees, worsening in winter, cracking and scaling, burning sensation on contact.',
    possibleCause:
      'Vata-Pitta dushti affecting Twak (skin), Rakta (blood), and Lasika (lymph). Triggered by synthetic clothing, harsh soaps, and stress.',
    ayurvedicExplanation:
      'Vicharchika corresponds closely to atopic dermatitis. Charaka identifies this as Kshudra Kushtha — a mild skin disorder caused by Tridosha vitiation with Rakta dushti. The dryness and cracking indicate Vata predominance, while the burning and inflammation point to Pitta involvement.',
    doshaInvolvement: 'Vata + Pitta (Tridosha with Rakta dushti)',
    treatmentPrinciple:
      'Raktashodhana (blood purification), Twak prasadana (skin nourishment), Snehana (oleation), and external Lepa application.',
    medicineCategory:
      'Neem (Azadirachta indica), Manjistha (Rubia cordifolia), Gandhaka Rasayana, Mahamarichadi Taila (external)',
    dietLifestyle:
      'Avoid nightshade vegetables, spicy foods, and fermented foods. Include turmeric milk, pomegranate, and amla. Use coconut oil for moisturizing. Practice stress reduction with yoga nidra.',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'post-004',
    authorId: 'doctor-004',
    authorName: 'Dr. Siddharth Kulkarni',
    authorIsVerified: true,
    caseTitle: 'GERD & Hyperacidity — Amlapitta',
    category: 'Gastroenterology',
    symptoms:
      'Burning in chest and throat after meals, sour belching, nausea, loss of appetite, heaviness in abdomen, disturbed sleep due to reflux.',
    possibleCause:
      'Pitta aggravation in Amashaya (stomach) due to irregular eating, spicy/oily food, late-night meals, stress, and excess tea/coffee.',
    ayurvedicExplanation:
      'Amlapitta is the Ayurvedic parallel to GERD. Excess Pitta vitiation in the Pachak Sthana (digestive zone) leads to increased Amla Guna (sourness), irritating the Annavaha Srotas (food channels) and causing retrograde flow — Urdhvaga Amlapitta.',
    doshaInvolvement: 'Pitta (primary), Kapha (secondary — causing mucus accumulation)',
    treatmentPrinciple:
      'Pitta shamana, Amlapitta hara chikitsa, Vamana (therapeutic emesis in severe cases), and Shatavari-based Rasayana.',
    medicineCategory: 'Avipattikar Churna, Shatavari Kalpa, Kamdudha Ras, Licorice (Yashtimadhu)',
    dietLifestyle:
      'Eat on time, avoid skipping meals. No spicy, fried, or sour foods. Eat small portions. Drink coconut water. Sleep with head slightly elevated. Avoid stress and overthinking.',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

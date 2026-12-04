import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Upload,
  Save,
  ShoppingBag,
  Send,
  Check,
  Ruler,
  Palette,
  Crown,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { SellerProfile } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { LotusDivider } from '../components/SacredMotifs';
import { LadduGopalPreview, SideViewId } from '../components/LadduGopalPreview';

const KRISHNA_TYPES = [
  {
    id: 'laddu-gopal',
    name: 'Laddu Gopal Ji (Seated)',
    nameHi: 'लड्डू गोपाल जी',
    subtitle: 'Classic crawling Bal-Krishna idol (Size 0–24)',
    defaultSizeGroup: 'laddu' as const,
  },
  {
    id: 'bal-gopal',
    name: 'Bal Gopal / Makhan Chor',
    nameHi: 'बाल गोपाल (माखन चोर)',
    subtitle: 'Playful seated child Krishna',
    defaultSizeGroup: 'laddu' as const,
  },
  {
    id: 'banke-bihari',
    name: 'Banke Bihari / Standing Kanha',
    nameHi: 'बाँके बिहारी जी',
    subtitle: 'Standing Tribhanga flute posture (6″–36″)',
    defaultSizeGroup: 'standing' as const,
  },
  {
    id: 'radha-krishna',
    name: 'Radha Krishna Yugal Jodi',
    nameHi: 'राधा-कृष्ण युगल जोड़ी',
    subtitle: 'Matched pair (Lehenga-Odhni + Dhoti-Patka)',
    defaultSizeGroup: 'standing' as const,
  },
  {
    id: 'shrinathji',
    name: 'Shrinathji / Nathdwara Swaroop',
    nameHi: 'श्रीनाथजी स्वरूप',
    subtitle: 'Pustimarg raised-arm Vagha & Pichwai',
    defaultSizeGroup: 'standing' as const,
  },
];

const IDOL_MATERIALS = [
  'Brass / Ashtadhatu (Golden)',
  'Shyam-Varn / Kasauti Stone',
  'Makrana White Marble',
  'Pure Silver Finish',
];

const ALL_IDOL_SIZES = [
  { label: 'Size 0 (2 in)', specs: 'Height 2″ · Ghera 4″', group: 'laddu' },
  { label: 'Size 1 (2.5 in)', specs: 'Height 2.5″ · Ghera 5″', group: 'laddu' },
  { label: 'Size 2 (3 in)', specs: 'Height 3″ · Ghera 6″', group: 'laddu' },
  { label: 'Size 3 (3.8 in)', specs: 'Height 3.8″ · Ghera 7″', group: 'laddu' },
  { label: 'Size 4 (4.5 in)', specs: 'Height 4.5″ · Ghera 8″', group: 'laddu' },
  { label: 'Size 5 (5.5 in)', specs: 'Height 5.5″ · Ghera 10″', group: 'laddu' },
  { label: 'Size 6 (6.5 in)', specs: 'Height 6.5″ · Ghera 12″', group: 'laddu' },
  { label: 'Size 7 (7.5 in)', specs: 'Height 7.5″ · Ghera 13.5″', group: 'laddu' },
  { label: 'Size 8 (8.5 in)', specs: 'Height 8.5″ · Ghera 15″', group: 'laddu' },
  { label: 'Size 9 (9.5 in)', specs: 'Height 9.5″ · Ghera 16.5″', group: 'laddu' },
  { label: 'Size 10 (10.5 in)', specs: 'Height 10.5″ · Ghera 18″', group: 'laddu' },
  { label: 'Size 11 (11.5 in)', specs: 'Height 11.5″ · Ghera 19.5″', group: 'laddu' },
  { label: 'Size 12 (12.5 in)', specs: 'Height 12.5″ · Ghera 21″', group: 'laddu' },
  { label: 'Size 14 (Temple)', specs: 'Height 14″ · Ghera 24″', group: 'laddu' },
  { label: 'Size 16 (Grand Temple)', specs: 'Height 16″ · Ghera 27″', group: 'laddu' },
  { label: 'Size 18 (Maharaja)', specs: 'Height 18″ · Ghera 30″', group: 'laddu' },
  { label: 'Size 21 (Mandir Vigrah)', specs: 'Height 21″ · Ghera 34″', group: 'laddu' },
  { label: 'Size 24 (Large Vigrah)', specs: 'Height 24″ · Ghera 38″', group: 'laddu' },
  { label: 'Standing 6 in', specs: 'Height 6″ · Dhoti 3.5″', group: 'standing' },
  { label: 'Standing 9 in', specs: 'Height 9″ · Dhoti 5.5″', group: 'standing' },
  { label: 'Standing 12 in', specs: 'Height 12″ · Dhoti 7.5″', group: 'standing' },
  { label: 'Standing 15 in', specs: 'Height 15″ · Dhoti 9.5″', group: 'standing' },
  { label: 'Standing 18 in', specs: 'Height 18″ · Dhoti 11.5″', group: 'standing' },
  { label: 'Standing 24 in', specs: 'Height 24″ · Dhoti 15″', group: 'standing' },
  { label: 'Standing 36 in', specs: 'Height 36″ · Dhoti 22″', group: 'standing' },
  { label: 'Custom Measurements', specs: 'Exact inch tailoring', group: 'all' },
];

const SIDE_VIEWS: Array<{ id: SideViewId; label: string; labelHi: string; note: string }> = [
  { id: 'front', label: 'Front', labelHi: 'सम्मुख', note: 'Mukut, Haar, Patka, Bansuri & full circular Ghera' },
  { id: 'left', label: 'Left Side', labelHi: 'वाम पार्श्व', note: 'Left armhole comfort, side pleats & Kundal drape' },
  { id: 'right', label: 'Right Side', labelHi: 'दक्षिण पार्श्व', note: 'Right armhole clearance, Laddu/Bansuri hand & Morpankh' },
  { id: 'back', label: 'Back View', labelHi: 'पृष्ठ दर्शन', note: 'Back soft Dori/Velcro tie & 360° zari ghera border' },
];

const FABRICS = [
  'Pure Vrindavan Cotton',
  'Banarasi Silk Brocade',
  'Royal Velvet',
  'Chanderi Organza',
  'Georgette Net',
  'Quilted Winter Pashmina',
];

const CLOTHES_COLORS = [
  { name: 'Royal Maroon', hex: '#702B38' },
  { name: 'Peacock Teal', hex: '#176B68' },
  { name: 'Pitambari Yellow', hex: '#D4A024' },
  { name: 'Radha Lotus Pink', hex: '#C25978' },
  { name: 'Ivory Cream', hex: '#EDE2CF' },
  { name: 'Shyam Midnight Blue', hex: '#1E3A5F' },
  { name: 'Saffron Kesariya', hex: '#D96B27' },
  { name: 'Emerald Green', hex: '#1F6F4A' },
];

const BORDER_COLORS = [
  { name: 'Antique Gold', hex: '#C49A50' },
  { name: 'Temple Silver', hex: '#E2E8F0' },
  { name: 'Rose Copper', hex: '#C47A5A' },
  { name: 'Pearl Ivory', hex: '#FCF8F1' },
];

const ORNAMENT_FINISHES = [
  { name: 'Antique Gold + Ruby', metal: '#D4A853', gem: '#A6283B' },
  { name: 'Pure Silver + Emerald', metal: '#CBD5E1', gem: '#176B68' },
  { name: 'Rose Gold + Pearl', metal: '#D88B72', gem: '#FCF8F1' },
  { name: 'Temple Gold + Peacock', metal: '#C49A50', gem: '#176B68' },
];

const PATTERNS = [
  'Peacock Feather Motifs',
  'Sacred Lotus & Vine',
  'Traditional Leheriya',
  'Royal Temple Arch Border',
  'Floral Brij Chintz',
];

const EMBROIDERIES = [
  'Gota Patti Border',
  'Royal Zardozi & Dabka',
  'Kundan & Pearl Handwork',
  'Resham Floral Threadwork',
  'Mirror & Sequins Festive',
];

const POSHAK_STYLES = [
  'Classic Circular Ghera',
  'Layered Peacock Trail',
  'Royal Lehenga & Patka',
  'Angarkha & Dhoti Set',
  'Maharaja Darbar Set',
];

const JEWELLERY_ITEMS = [
  'Kundan Mukut',
  'Natural Morpankh',
  'Makar Kundal Earrings',
  'Satlada Haar',
  'Golden Kada & Payal',
  'Tulsi & Vaijayanti Mala',
];

const BANSURI_OPTIONS = [
  'None',
  'Antique Gold Pearl Bansuri',
  'Meenakari Pearl Flute',
  'Pure Silver Morpankh Flute',
];

const PICHWAI_OPTIONS = [
  'None',
  'Lotus & Kamdhenu Pichwai',
  'Sharad Purnima Raas Pichwai',
  'Kadamba Forest Peacock Pichoi',
];

const FESTIVALS = [
  'Daily Seva',
  'Janmashtami',
  'Radhashtami',
  'Holi',
  'Diwali',
  'Sharad Purnima',
  'Kartik Month',
  'Govardhan Puja',
  'Annakut',
];

const QUICK_LOOK_PRESETS = [
  {
    name: 'Mangala Morning',
    fabric: 'Pure Vrindavan Cotton',
    primaryColor: '#D96B27',
    secondaryColor: '#FCF8F1',
    ornamentColor: '#D4A853',
    ornamentGemColor: '#A6283B',
    pattern: 'Floral Brij Chintz',
    embroidery: 'Gota Patti Border',
    poshakStyle: 'Classic Circular Ghera',
    jewelleryOptions: ['Kundan Mukut', 'Tulsi & Vaijayanti Mala'],
    bansuriStyle: 'Antique Gold Pearl Bansuri',
    pichwaiBackground: 'None',
    festivalOccasion: 'Daily Seva',
  },
  {
    name: 'Peacock Shringar',
    fabric: 'Banarasi Silk Brocade',
    primaryColor: '#176B68',
    secondaryColor: '#C49A50',
    ornamentColor: '#C49A50',
    ornamentGemColor: '#176B68',
    pattern: 'Peacock Feather Motifs',
    embroidery: 'Kundan & Pearl Handwork',
    poshakStyle: 'Layered Peacock Trail',
    jewelleryOptions: ['Kundan Mukut', 'Natural Morpankh', 'Makar Kundal Earrings', 'Satlada Haar', 'Golden Kada & Payal'],
    bansuriStyle: 'Meenakari Pearl Flute',
    pichwaiBackground: 'Kadamba Forest Peacock Pichoi',
    festivalOccasion: 'Govardhan Puja',
  },
  {
    name: 'Janmashtami Darbar',
    fabric: 'Royal Velvet',
    primaryColor: '#702B38',
    secondaryColor: '#C49A50',
    ornamentColor: '#D4A853',
    ornamentGemColor: '#A6283B',
    pattern: 'Royal Temple Arch Border',
    embroidery: 'Royal Zardozi & Dabka',
    poshakStyle: 'Maharaja Darbar Set',
    jewelleryOptions: ['Kundan Mukut', 'Natural Morpankh', 'Makar Kundal Earrings', 'Satlada Haar', 'Golden Kada & Payal', 'Tulsi & Vaijayanti Mala'],
    bansuriStyle: 'Antique Gold Pearl Bansuri',
    pichwaiBackground: 'Lotus & Kamdhenu Pichwai',
    festivalOccasion: 'Janmashtami',
  },
  {
    name: 'Sharad Purnima',
    fabric: 'Chanderi Organza',
    primaryColor: '#EDE2CF',
    secondaryColor: '#E2E8F0',
    ornamentColor: '#CBD5E1',
    ornamentGemColor: '#176B68',
    pattern: 'Sacred Lotus & Vine',
    embroidery: 'Kundan & Pearl Handwork',
    poshakStyle: 'Royal Lehenga & Patka',
    jewelleryOptions: ['Kundan Mukut', 'Makar Kundal Earrings', 'Satlada Haar', 'Golden Kada & Payal'],
    bansuriStyle: 'Pure Silver Morpankh Flute',
    pichwaiBackground: 'Sharad Purnima Raas Pichwai',
    festivalOccasion: 'Sharad Purnima',
  },
  {
    name: 'Phoolon Ki Holi',
    fabric: 'Georgette Net',
    primaryColor: '#C25978',
    secondaryColor: '#C49A50',
    ornamentColor: '#D88B72',
    ornamentGemColor: '#FCF8F1',
    pattern: 'Sacred Lotus & Vine',
    embroidery: 'Mirror & Sequins Festive',
    poshakStyle: 'Classic Circular Ghera',
    jewelleryOptions: ['Kundan Mukut', 'Natural Morpankh', 'Satlada Haar'],
    bansuriStyle: 'Pure Silver Morpankh Flute',
    pichwaiBackground: 'Lotus & Kamdhenu Pichwai',
    festivalOccasion: 'Holi',
  },
];

const DRAFT_STORAGE_KEY = 'shringarika_custom_kanha_draft';

export const DesignYourOwnPage: React.FC = () => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const savedDraft = (() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [sellers, setSellers] = useState<SellerProfile[]>([]);
  const [title, setTitle] = useState<string>(savedDraft?.title || 'My Custom Kanha Shringar');
  const [krishnaType, setKrishnaType] = useState<string>(savedDraft?.krishnaType || KRISHNA_TYPES[0].name);
  const [idolMaterial, setIdolMaterial] = useState<string>(savedDraft?.idolMaterial || IDOL_MATERIALS[0]);
  const [idolSize, setIdolSize] = useState<string>(savedDraft?.idolSize || 'Size 4 (4.5 in)');
  const [sizeTab, setSizeTab] = useState<'laddu' | 'standing' | 'all'>('all');
  const [activeSideView, setActiveSideView] = useState<SideViewId>('front');
  const [customMeasurements, setCustomMeasurements] = useState(
    savedDraft?.customMeasurements || {
      heightInches: 5.5,
      chestInches: 3.5,
      waistInches: 3.2,
      shoulderInches: 2.0,
    }
  );
  const [fabric, setFabric] = useState<string>(savedDraft?.fabric || 'Banarasi Silk Brocade');
  const [primaryColor, setPrimaryColor] = useState<string>(savedDraft?.primaryColor || '#702B38');
  const [secondaryColor, setSecondaryColor] = useState<string>(savedDraft?.secondaryColor || '#C49A50');
  const [ornamentColor, setOrnamentColor] = useState<string>(savedDraft?.ornamentColor || '#D4A853');
  const [ornamentGemColor, setOrnamentGemColor] = useState<string>(savedDraft?.ornamentGemColor || '#A6283B');
  const [pattern, setPattern] = useState<string>(savedDraft?.pattern || 'Peacock Feather Motifs');
  const [embroidery, setEmbroidery] = useState<string>(savedDraft?.embroidery || 'Royal Zardozi & Dabka');
  const [poshakStyle, setPoshakStyle] = useState<string>(savedDraft?.poshakStyle || 'Classic Circular Ghera');
  const [jewelleryOptions, setJewelleryOptions] = useState<string[]>(
    savedDraft?.jewelleryOptions || ['Kundan Mukut', 'Natural Morpankh', 'Satlada Haar', 'Makar Kundal Earrings', 'Golden Kada & Payal']
  );
  const [bansuriStyle, setBansuriStyle] = useState<string>(savedDraft?.bansuriStyle || 'Meenakari Pearl Flute');
  const [pichwaiBackground, setPichwaiBackground] = useState<string>(savedDraft?.pichwaiBackground || 'Lotus & Kamdhenu Pichwai');
  const [festivalOccasion, setFestivalOccasion] = useState<string>(savedDraft?.festivalOccasion || 'Janmashtami');
  const [selectedSeller, setSelectedSeller] = useState<string>('');
  const [referenceImages, setReferenceImages] = useState<string[]>(savedDraft?.referenceImages || []);
  const [notes, setNotes] = useState<string>(savedDraft?.notes || '');
  const [estimatedPrice, setEstimatedPrice] = useState<number>(3665);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Persist draft in localStorage continuously so login redirect never loses work
  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          title,
          krishnaType,
          idolMaterial,
          idolSize,
          customMeasurements,
          fabric,
          primaryColor,
          secondaryColor,
          ornamentColor,
          ornamentGemColor,
          pattern,
          embroidery,
          poshakStyle,
          jewelleryOptions,
          bansuriStyle,
          pichwaiBackground,
          festivalOccasion,
          referenceImages,
          notes,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [
    title,
    krishnaType,
    idolMaterial,
    idolSize,
    customMeasurements,
    fabric,
    primaryColor,
    secondaryColor,
    ornamentColor,
    ornamentGemColor,
    pattern,
    embroidery,
    poshakStyle,
    jewelleryOptions,
    bansuriStyle,
    pichwaiBackground,
    festivalOccasion,
    referenceImages,
    notes,
  ]);

  useEffect(() => {
    apiRequest<{ sellers: SellerProfile[] }>('/sellers/public').then((res) => {
      setSellers(res.sellers);
      if (res.sellers[0]) setSelectedSeller(res.sellers[0]._id);
    });
  }, []);

  // Fetch dynamic price from backend whenever selections change
  useEffect(() => {
    const timer = setTimeout(() => {
      apiRequest<{ estimatedPrice: number }>('/custom-designs/estimate', {
        method: 'POST',
        body: JSON.stringify({
          krishnaType,
          idolSize,
          fabric,
          embroidery,
          poshakStyle,
          jewelleryOptions,
          bansuriStyle,
          pichwaiBackground,
        }),
      })
        .then((res) => setEstimatedPrice(res.estimatedPrice))
        .catch(() => {});
    }, 120);
    return () => clearTimeout(timer);
  }, [krishnaType, idolSize, fabric, embroidery, poshakStyle, jewelleryOptions, bansuriStyle, pichwaiBackground]);

  const toggleJewellery = (item: string) => {
    setJewelleryOptions((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSelectKrishnaType = (kt: (typeof KRISHNA_TYPES)[number]) => {
    setKrishnaType(kt.name);
    setSizeTab(kt.defaultSizeGroup);
    if (kt.defaultSizeGroup === 'standing' && idolSize.startsWith('Size ')) {
      setIdolSize('Standing 12 in');
    } else if (kt.defaultSizeGroup === 'laddu' && idolSize.startsWith('Standing ')) {
      setIdolSize('Size 4 (4.5 in)');
    }
  };

  const applyPreset = (preset: (typeof QUICK_LOOK_PRESETS)[number]) => {
    setFabric(preset.fabric);
    setPrimaryColor(preset.primaryColor);
    setSecondaryColor(preset.secondaryColor);
    setOrnamentColor(preset.ornamentColor);
    setOrnamentGemColor(preset.ornamentGemColor);
    setPattern(preset.pattern);
    setEmbroidery(preset.embroidery);
    setPoshakStyle(preset.poshakStyle);
    setJewelleryOptions(preset.jewelleryOptions);
    setBansuriStyle(preset.bansuriStyle);
    setPichwaiBackground(preset.pichwaiBackground);
    setFestivalOccasion(preset.festivalOccasion);
    showToast(`Applied "${preset.name}" Seva Look onto Laddu Gopal Ji`);
  };

  const handleResetDesign = () => {
    setTitle('My Custom Kanha Shringar');
    setKrishnaType(KRISHNA_TYPES[0].name);
    setIdolMaterial(IDOL_MATERIALS[0]);
    setIdolSize('Size 4 (4.5 in)');
    setActiveSideView('front');
    setFabric('Banarasi Silk Brocade');
    setPrimaryColor('#702B38');
    setSecondaryColor('#C49A50');
    setOrnamentColor('#D4A853');
    setOrnamentGemColor('#A6283B');
    setPattern('Peacock Feather Motifs');
    setEmbroidery('Royal Zardozi & Dabka');
    setPoshakStyle('Classic Circular Ghera');
    setJewelleryOptions(['Kundan Mukut', 'Natural Morpankh', 'Satlada Haar', 'Makar Kundal Earrings', 'Golden Kada & Payal']);
    setBansuriStyle('Meenakari Pearl Flute');
    setPichwaiBackground('Lotus & Kamdhenu Pichwai');
    setFestivalOccasion('Janmashtami');
    setReferenceImages([]);
    setNotes('');
    showToast('Studio reset to default Royal Maroon Shringar', 'info');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!user) {
      showToast('Please sign in to upload a reference image (your design is saved)', 'info');
      navigate('/auth');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await apiRequest<{ url: string }>('/upload', {
        method: 'POST',
        body: formData,
      });
      setReferenceImages((prev) => [...prev, res.url]);
      showToast('Reference image uploaded');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitDesign = async (action: 'save' | 'cart' | 'seller') => {
    if (!user) {
      showToast('Please sign in to continue — your custom design has been preserved!', 'info');
      navigate('/auth');
      return;
    }
    setSubmitting(true);
    try {
      const status = action === 'seller' ? 'submitted_to_seller' : 'saved';
      const res = await apiRequest<{ design: { _id: string } }>('/custom-designs', {
        method: 'POST',
        body: JSON.stringify({
          title,
          krishnaType,
          idolMaterial,
          seller: selectedSeller || undefined,
          idolSize,
          customMeasurements: idolSize === 'Custom Measurements' ? customMeasurements : undefined,
          fabric,
          primaryColor,
          secondaryColor,
          ornamentColor,
          pattern,
          embroidery,
          poshakStyle,
          jewelleryOptions,
          bansuriStyle,
          pichwaiBackground,
          festivalOccasion,
          referenceImages:
            referenceImages.length > 0 ? referenceImages : ['/images/hero-laddu-gopal.jpg'],
          notes,
          status,
        }),
      });

      if (action === 'cart') {
        await addToCart({
          itemType: 'custom_design',
          customDesignId: res.design._id,
          sizeLabel: idolSize,
          quantity: 1,
        });
        showToast('Custom Shringar saved & added to your cart!');
        navigate('/cart');
      } else if (action === 'seller') {
        showToast('Custom order sent to Vrindavan artisan! Track it in your Dashboard.');
        navigate('/dashboard?tab=designs');
      } else {
        showToast('Design saved to your Devotee Studio!');
      }
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const cycleAngle = (dir: -1 | 1) => {
    const order: SideViewId[] = ['front', 'left', 'back', 'right'];
    const idx = order.indexOf(activeSideView);
    setActiveSideView(order[(idx + dir + order.length) % order.length]);
  };

  const currentSideObj = SIDE_VIEWS.find((v) => v.id === activeSideView) || SIDE_VIEWS[0];
  const visibleSizes = ALL_IDOL_SIZES.filter((s) => sizeTab === 'all' || s.group === sizeTab || s.group === 'all');

  return (
    <div className="min-h-screen vrindavan-jaali-bg py-8 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <LotusDivider
          eyebrow="Bespoke Seva Atelier"
          title="Design Your Own Kanha"
          subtitle="Customize one Laddu Gopal Ji live — change size (scales visually), clothes color, ornaments finish, and rotate across all 4 sides."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: SINGLE LADDU GOPAL JI LIVE INTERACTIVE PREVIEW */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <div className="rounded-3xl bg-[#FCF8F1] border-2 border-[#C49A50]/60 shadow-sacred p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#176B68]">
                  Live Interactive Kanha Ji
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#702B38] text-[#F7F0E4] text-xs font-semibold">
                    {idolSize}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetDesign}
                    title="Reset customization"
                    className="p-1.5 rounded-full border border-[#C49A50]/50 text-[#702B38] hover:bg-[#EDE2CF]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 4-Side Angle Tabs */}
              <div className="grid grid-cols-4 gap-1.5 mb-3">
                {SIDE_VIEWS.map((v) => (
                  <button
                    type="button"
                    key={v.id}
                    onClick={() => setActiveSideView(v.id)}
                    className={`py-1.5 px-2 rounded-xl text-xs font-semibold border transition text-center ${
                      activeSideView === v.id
                        ? 'bg-[#702B38] text-[#F7F0E4] border-[#702B38] shadow-sm'
                        : 'bg-[#F7F0E4] text-[#493326] border-[#C49A50]/45 hover:border-[#702B38]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              {/* Single Laddu Gopal Preview Canvas + Quick Rotate Arrows */}
              <div className="relative">
                <LadduGopalPreview
                  krishnaType={krishnaType}
                  idolMaterial={idolMaterial}
                  idolSize={idolSize}
                  customHeightInches={customMeasurements.heightInches}
                  fabric={fabric}
                  primaryColor={primaryColor}
                  secondaryColor={secondaryColor}
                  ornamentColor={ornamentColor}
                  ornamentGemColor={ornamentGemColor}
                  pattern={pattern}
                  embroidery={embroidery}
                  poshakStyle={poshakStyle}
                  jewelleryOptions={jewelleryOptions}
                  bansuriStyle={bansuriStyle}
                  pichwaiBackground={pichwaiBackground}
                  sideView={activeSideView}
                />

                <button
                  type="button"
                  onClick={() => cycleAngle(-1)}
                  aria-label="Rotate left"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#FCF8F1]/90 border border-[#C49A50] text-[#702B38] flex items-center justify-center shadow hover:bg-[#702B38] hover:text-[#F7F0E4] transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => cycleAngle(1)}
                  aria-label="Rotate right"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#FCF8F1]/90 border border-[#C49A50] text-[#702B38] flex items-center justify-center shadow hover:bg-[#702B38] hover:text-[#F7F0E4] transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Current View & Active Swatches Summary */}
              <div className="mt-4 rounded-2xl bg-[#F7F0E4] border border-[#C49A50]/35 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#702B38]">
                  <span className="inline-flex items-center gap-1">
                    <RotateCw className="w-3.5 h-3.5 text-[#176B68]" />
                    {currentSideObj.label} ({currentSideObj.labelHi})
                  </span>
                  <span className="text-[#176B68]">{krishnaType.split('(')[0].trim()}</span>
                </div>
                <p className="text-xs text-[#493326]/85">{currentSideObj.note}</p>

                {/* Quick-Try Seva Presets */}
                <div className="pt-1 border-t border-[#C49A50]/20">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#735847] mb-1.5">
                    One-Click Seva Look Try-On
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_LOOK_PRESETS.map((preset) => (
                      <button
                        type="button"
                        key={preset.name}
                        onClick={() => applyPreset(preset)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FCF8F1] border border-[#C49A50]/50 hover:border-[#702B38] text-[10px] font-semibold text-[#493326] transition"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/20"
                          style={{ backgroundColor: preset.primaryColor }}
                        />
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic Price & Actions */}
              <div className="mt-5 pt-4 border-t border-[#C49A50]/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#735847]">Dynamic Estimated Price</p>
                    <p className="text-3xl font-bold text-[#702B38]">{formatINR(estimatedPrice)}</p>
                  </div>
                  <div className="text-right text-xs text-[#735847]">
                    <p className="font-semibold text-[#176B68]">{jewelleryOptions.length} Ornaments</p>
                    <p>{festivalOccasion}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmitDesign('cart')}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#702B38] text-[#F7F0E4] text-sm font-semibold hover:bg-[#521D27] transition disabled:opacity-60"
                  >
                    <ShoppingBag className="w-4 h-4" /> Save &amp; Add to Cart
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmitDesign('seller')}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#176B68] text-[#F7F0E4] text-sm font-semibold hover:bg-[#0F4D4B] transition disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" /> Send to Seller
                  </button>
                </div>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmitDesign('save')}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-[#C49A50] text-[#702B38] text-sm font-semibold hover:bg-[#EDE2CF] transition disabled:opacity-60"
                >
                  <Save className="w-4 h-4" /> Save Design Draft
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: ALL CUSTOMIZATION CONTROLS */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Krishna Swaroop & Idol Material */}
            <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-4 shadow-sm">
              <h2 className="font-display text-xl font-bold text-[#702B38] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#C49A50]" /> 1. Krishna Ji Swaroop &amp; Idol Finish
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {KRISHNA_TYPES.map((kt) => {
                  const selected = krishnaType === kt.name;
                  return (
                    <button
                      type="button"
                      key={kt.id}
                      onClick={() => handleSelectKrishnaType(kt)}
                      className={`p-3.5 rounded-2xl border text-left transition ${
                        selected
                          ? 'bg-[#702B38] text-[#F7F0E4] border-[#702B38] shadow-sm'
                          : 'bg-[#F7F0E4] text-[#493326] border-[#C49A50]/40 hover:border-[#702B38]'
                      }`}
                    >
                      <p className="font-display text-sm font-bold">{kt.name}</p>
                      <p className={`text-[11px] font-devanagari ${selected ? 'text-[#DFC07D]' : 'text-[#176B68]'}`}>
                        {kt.nameHi}
                      </p>
                      <p className={`text-[11px] mt-0.5 ${selected ? 'text-[#F7F0E4]/85' : 'text-[#735847]'}`}>
                        {kt.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#735847] mb-2">
                  Idol Finish (Updates Laddu Gopal appearance live)
                </label>
                <div className="flex flex-wrap gap-2">
                  {IDOL_MATERIALS.map((mat) => (
                    <button
                      type="button"
                      key={mat}
                      onClick={() => setIdolMaterial(mat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                        idolMaterial === mat
                          ? 'bg-[#176B68] text-[#F7F0E4] border-[#176B68]'
                          : 'bg-[#F7F0E4] text-[#493326] border-[#C49A50]/40 hover:border-[#702B38]'
                      }`}
                    >
                      {mat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Size Selector (Visually Scales Laddu Gopal) */}
            <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-4 shadow-sm">
              <h2 className="font-display text-xl font-bold text-[#702B38] flex items-center gap-2">
                <Ruler className="w-5 h-5 text-[#C49A50]" /> 2. Select Idol Size (Scales Preview Live)
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#735847] mb-1">Design Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm font-medium"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#735847]">
                  Select Size 0 to 24, Standing, or Custom Inches
                </span>
                <div className="inline-flex rounded-full bg-[#F7F0E4] p-0.5 border border-[#C49A50]/40 text-[11px] font-semibold">
                  {[
                    { id: 'all', label: 'All Sizes' },
                    { id: 'laddu', label: 'Laddu Gopal (0–24)' },
                    { id: 'standing', label: 'Standing (6″–36″)' },
                  ].map((tItem) => (
                    <button
                      type="button"
                      key={tItem.id}
                      onClick={() => setSizeTab(tItem.id as any)}
                      className={`px-3 py-1 rounded-full transition ${
                        sizeTab === tItem.id ? 'bg-[#702B38] text-[#F7F0E4]' : 'text-[#493326]'
                      }`}
                    >
                      {tItem.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                {visibleSizes.map((sz) => (
                  <button
                    type="button"
                    key={sz.label}
                    onClick={() => setIdolSize(sz.label)}
                    className={`px-3 py-2 rounded-xl text-left border transition ${
                      idolSize === sz.label
                        ? 'bg-[#702B38] text-[#F7F0E4] border-[#702B38]'
                        : 'bg-[#F7F0E4] text-[#493326] border-[#C49A50]/40 hover:border-[#702B38]'
                    }`}
                  >
                    <p className="text-xs font-bold">{sz.label}</p>
                    <p className={`text-[10px] ${idolSize === sz.label ? 'text-[#DFC07D]' : 'text-[#735847]'}`}>
                      {sz.specs}
                    </p>
                  </button>
                ))}
              </div>

              {idolSize === 'Custom Measurements' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {(['heightInches', 'chestInches', 'waistInches', 'shoulderInches'] as const).map((field) => (
                    <div key={field}>
                      <label className="block text-[11px] font-semibold text-[#735847] capitalize mb-1">
                        {field.replace('Inches', ' (in)')}
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="2"
                        max="36"
                        value={customMeasurements[field]}
                        onChange={(e) =>
                          setCustomMeasurements((prev: any) => ({ ...prev, [field]: Number(e.target.value) }))
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Clothes Color, Embroidery Border Color & Craft */}
            <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-5 shadow-sm">
              <h2 className="font-display text-xl font-bold text-[#702B38] flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#C49A50]" /> 3. Clothes Colour, Fabric &amp; Craft
              </h2>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-[#735847]">Clothes Colour (Vastra)</label>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#176B68] cursor-pointer">
                    Custom Color:
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-6 h-6 rounded border border-[#C49A50] cursor-pointer"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {CLOTHES_COLORS.map((c) => (
                    <button
                      type="button"
                      key={c.hex}
                      onClick={() => setPrimaryColor(c.hex)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                        primaryColor.toLowerCase() === c.hex.toLowerCase()
                          ? 'border-[#702B38] bg-[#EDE2CF] text-[#702B38]'
                          : 'border-[#C49A50]/35 bg-[#F7F0E4] text-[#493326]'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full border border-black/20" style={{ backgroundColor: c.hex }} />
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-[#735847]">Zari &amp; Embroidery Border Colour</label>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#176B68] cursor-pointer">
                    Custom:
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="w-6 h-6 rounded border border-[#C49A50] cursor-pointer"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {BORDER_COLORS.map((c) => (
                    <button
                      type="button"
                      key={c.hex}
                      onClick={() => setSecondaryColor(c.hex)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                        secondaryColor.toLowerCase() === c.hex.toLowerCase()
                          ? 'border-[#702B38] bg-[#EDE2CF] text-[#702B38]'
                          : 'border-[#C49A50]/35 bg-[#F7F0E4]'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full border border-black/20" style={{ backgroundColor: c.hex }} />
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#735847] mb-1">Fabric</label>
                  <select
                    value={fabric}
                    onChange={(e) => setFabric(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                  >
                    {FABRICS.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#735847] mb-1">Poshak Style</label>
                  <select
                    value={poshakStyle}
                    onChange={(e) => setPoshakStyle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                  >
                    {POSHAK_STYLES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#735847] mb-1">Motif Pattern</label>
                  <select
                    value={pattern}
                    onChange={(e) => setPattern(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                  >
                    {PATTERNS.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#735847] mb-1">Embroidery Work</label>
                  <select
                    value={embroidery}
                    onChange={(e) => setEmbroidery(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                  >
                    {EMBROIDERIES.map((em) => (
                      <option key={em}>{em}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 4. Ornaments, Ornaments Colour, Bansuri & Pichwai */}
            <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-5 shadow-sm">
              <h2 className="font-display text-xl font-bold text-[#702B38] flex items-center gap-2">
                <Crown className="w-5 h-5 text-[#C49A50]" /> 4. Ornaments Colour, Mukut, Bansuri &amp; Pichwai
              </h2>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-[#735847]">Ornaments &amp; Mukut Finish Colour</label>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#176B68] cursor-pointer">
                    Custom Metal:
                    <input
                      type="color"
                      value={ornamentColor}
                      onChange={(e) => setOrnamentColor(e.target.value)}
                      className="w-6 h-6 rounded border border-[#C49A50] cursor-pointer"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ORNAMENT_FINISHES.map((of) => (
                    <button
                      type="button"
                      key={of.name}
                      onClick={() => {
                        setOrnamentColor(of.metal);
                        setOrnamentGemColor(of.gem);
                      }}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                        ornamentColor.toLowerCase() === of.metal.toLowerCase() &&
                        ornamentGemColor.toLowerCase() === of.gem.toLowerCase()
                          ? 'border-[#702B38] bg-[#EDE2CF] text-[#702B38]'
                          : 'border-[#C49A50]/35 bg-[#F7F0E4]'
                      }`}
                    >
                      <span className="flex items-center -space-x-1">
                        <span className="w-3.5 h-3.5 rounded-full border border-black/20" style={{ backgroundColor: of.metal }} />
                        <span className="w-3.5 h-3.5 rounded-full border border-black/20" style={{ backgroundColor: of.gem }} />
                      </span>
                      {of.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#735847] mb-2">
                  Toggle Ornaments On / Off
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {JEWELLERY_ITEMS.map((item) => {
                    const active = jewelleryOptions.includes(item);
                    return (
                      <button
                        type="button"
                        key={item}
                        onClick={() => toggleJewellery(item)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition ${
                          active
                            ? 'bg-[#176B68] text-[#F7F0E4] border-[#176B68]'
                            : 'bg-[#F7F0E4] text-[#493326] border-[#C49A50]/40'
                        }`}
                      >
                        <span>{item}</span>
                        {active && <Check className="w-4 h-4 text-[#DFC07D]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#735847] mb-1">Bansuri Selection</label>
                  <select
                    value={bansuriStyle}
                    onChange={(e) => setBansuriStyle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                  >
                    {BANSURI_OPTIONS.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#735847] mb-1">Pichwai Backdrop</label>
                  <select
                    value={pichwaiBackground}
                    onChange={(e) => setPichwaiBackground(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                  >
                    {PICHWAI_OPTIONS.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#735847] mb-1">Festival / Occasion</label>
                  <select
                    value={festivalOccasion}
                    onChange={(e) => setFestivalOccasion(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                  >
                    {FESTIVALS.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#735847] mb-1">Preferred Artisan Studio</label>
                  <select
                    value={selectedSeller}
                    onChange={(e) => setSelectedSeller(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
                  >
                    {sellers.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.storeName} ({s.city})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 5. Reference Image Upload & Notes */}
            <div className="rounded-3xl bg-[#FCF8F1] border border-[#C49A50]/40 p-6 space-y-4 shadow-sm">
              <h2 className="font-display text-xl font-bold text-[#702B38] flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#C49A50]" /> 5. Upload Reference Photo &amp; Notes
              </h2>
              <div className="flex flex-wrap items-center gap-4">
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-dashed border-[#702B38] text-xs font-semibold text-[#702B38] hover:bg-[#EDE2CF] transition">
                  <Upload className="w-4 h-4" />
                  {uploading ? 'Uploading...' : 'Upload Idol / Reference Photo'}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {referenceImages.map((img, i) => (
                  <div key={i} className="relative">
                    <img
                      src={img}
                      alt="Reference"
                      className="w-14 h-14 rounded-xl object-cover border border-[#C49A50]"
                    />
                    <button
                      type="button"
                      onClick={() => setReferenceImages((prev) => prev.filter((_, idx) => idx !== i))}
                      aria-label="Remove reference photo"
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#702B38] text-[#F7F0E4] text-[10px] font-bold flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Mention idol posture, preferred choli tie style (dori/velcro), or festival delivery date..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

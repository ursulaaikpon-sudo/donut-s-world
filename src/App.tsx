import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, Menu, Star, ArrowRight, Instagram, MessageCircle, Phone, Lock, Image as ImageIcon, X, Plus, Minus } from 'lucide-react';

export default function App() {
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [savedImageUrl, setSavedImageUrl] = useState('');
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<{name: string, price: number, qty: number, img?: string}[]>([]);

  const initialReviews = [
    { name: "Chloé M.", handle: "@chloestyles", text: "L'esthétique est incroyable, parfait pour mes stories Insta ! Et les donuts sont à tomber. 🍩✨", rating: 5 },
    { name: "Sarah T.", handle: "@sarah.fashion", text: "Obsédée par le design et le goût. Le donut au matcha est mon fav absolu ! Le packaging est super chic.", rating: 5 },
    { name: "Emma L.", handle: "@emmaloves", text: "Livraison rapide et présentation impeccable. C'est devenu mon incontournable pour mes brunchs du dimanche.", rating: 5 },
    { name: "Léna B.", handle: "@lenavibes", text: "Trop cute ! Les couleurs pastel et les saveurs sont juste parfaites. Je recommande à 100%.", rating: 5 }
  ];
  const [reviews, setReviews] = useState<{name: string, handle: string, text: string, rating: number}[]>(initialReviews);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [newReview, setNewReview] = useState({ name: '', handle: '', text: '', rating: 5 });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // Lock body scroll when any modal is open
  useEffect(() => {
    if (isAdminOpen || isCreateModalOpen || isCartOpen || isReviewModalOpen || isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isAdminOpen, isCreateModalOpen, isCartOpen, isReviewModalOpen, isMobileMenuOpen]);

  // Load saved image from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('customDonutImage');
    if (saved) {
      setSavedImageUrl(saved);
    }
    
    const savedReviews = localStorage.getItem('donutReviews');
    if (savedReviews) {
      setReviews(JSON.parse(savedReviews));
    }
  }, []);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'Shaneenkorellronelle123') {
      setIsAuthenticated(true);
    } else {
      alert('Mot de passe incorrect');
    }
  };

  const handleSaveImage = () => {
    if (!customImageUrl) return;
    
    let finalUrl = customImageUrl;
    // Auto-fix Imgur gallery links to direct image links
    if (finalUrl.includes('imgur.com') && !finalUrl.match(/\.(jpeg|jpg|gif|png)$/)) {
      const id = finalUrl.split('/').pop();
      finalUrl = `https://i.imgur.com/${id}.jpg`;
    }
    
    setSavedImageUrl(finalUrl);
    localStorage.setItem('customDonutImage', finalUrl);
    alert('Image mise à jour avec succès !');
    setCustomImageUrl('');
  };

  const addToCart = (item: {name: string, price: number, img?: string}) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.name === item.name);
      if (existing) {
        return prev.map(i => i.name === item.name ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQty = (name: string, delta: number) => {
    setCartItems(prev => prev.map(i => {
      if (i.name === name) {
        const newQty = Math.max(0, i.qty + delta);
        return { ...i, qty: newQty };
      }
      return i;
    }).filter(i => i.qty > 0));
  };

  const cartTotal = cartItems.reduce((sum, item) => sum + (item.price * item.qty), 0);

  const handleCheckout = () => {
    const subject = encodeURIComponent("Nouvelle Commande - Donut's World");
    const orderDetails = cartItems.map(item => `- ${item.qty}x ${item.name} (${(item.price * item.qty).toLocaleString()} FCFA)`).join('\n');
    const body = encodeURIComponent(`Bonjour,\n\nJe souhaite passer la commande suivante :\n\n${orderDetails}\n\nTotal: ${cartTotal.toLocaleString()} FCFA\n\nMerci de me recontacter pour la livraison et le paiement.\n\nCordialement,`);
    
    setCartItems([]);
    setIsCartOpen(false);
    
    setTimeout(() => {
      window.location.href = `mailto:oursweetdonuts@gmail.com?subject=${subject}&body=${body}`;
    }, 100);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.name || !newReview.text) return;
    
    const handle = newReview.handle || `@${newReview.name.toLowerCase().replace(/\s+/g, '')}`;
    const reviewToAdd = { ...newReview, handle };
    
    const updatedReviews = [reviewToAdd, ...reviews];
    setReviews(updatedReviews);
    localStorage.setItem('donutReviews', JSON.stringify(updatedReviews));
    
    setIsReviewModalOpen(false);
    setNewReview({ name: '', handle: '', text: '', rating: 5 });
    
    const subject = encodeURIComponent("Nouvel Avis - Donut's World");
    const body = encodeURIComponent(`Nouvel avis de ${reviewToAdd.name} (${reviewToAdd.handle}):\n\nNote: ${reviewToAdd.rating}/5\n\n"${reviewToAdd.text}"`);
    
    setTimeout(() => {
      window.location.href = `mailto:oursweetdonuts@gmail.com?subject=${subject}&body=${body}`;
    }, 100);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    
    const subject = encodeURIComponent("Nouvelle Inscription Newsletter - Donut's World");
    const body = encodeURIComponent(`Nouvelle inscription à la newsletter :\n\nEmail : ${newsletterEmail}`);
    
    setNewsletterEmail('');
    
    setTimeout(() => {
      window.location.href = `mailto:oursweetdonuts@gmail.com?subject=${subject}&body=${body}`;
    }, 100);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans selection:bg-[#E6D2D4]">
      {/* Navigation */}
      <nav className="fixed w-full z-50 bg-[#F8F9FA]/90 backdrop-blur-md border-b border-[#F0E4E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex-shrink-0 flex items-center gap-3">
              <img src="https://i.imgur.com/h45feOq.png" alt="Donut's World Logo" className="h-12 w-auto" referrerPolicy="no-referrer" />
              <span className="font-bold text-2xl tracking-tight text-[#5C4749] hidden sm:block">Donut's World</span>
            </div>
            <div className="hidden md:flex space-x-8 items-center">
              <a href="#menu" className="text-slate-600 hover:text-[#C89FA3] font-medium transition-colors">Notre Menu</a>
              <a href="#custom" className="text-slate-600 hover:text-[#C89FA3] font-medium transition-colors">Créez le Vôtre</a>
              <a href="#about" className="text-slate-600 hover:text-[#C89FA3] font-medium transition-colors">À Propos</a>
              <button 
                onClick={() => setIsAdminOpen(true)}
                className="text-slate-400 hover:text-[#C89FA3] transition-colors"
                title="Accès Admin"
              >
                <Lock size={18} />
              </button>
              <button 
                onClick={() => setIsCartOpen(true)}
                className="bg-[#C89FA3] hover:bg-[#B58A8E] text-white px-6 py-2.5 rounded-full font-medium transition-all flex items-center gap-2 shadow-sm hover:shadow-md relative"
              >
                <ShoppingBag size={18} />
                Commander
                {cartItems.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#7A8B5E] text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                    {cartItems.reduce((sum, item) => sum + item.qty, 0)}
                  </span>
                )}
              </button>
            </div>
            <div className="md:hidden flex items-center gap-4">
              <button 
                onClick={() => setIsAdminOpen(true)}
                className="text-slate-400 hover:text-[#C89FA3]"
              >
                <Lock size={20} />
              </button>
              <button 
                onClick={() => setIsCartOpen(true)}
                className="text-slate-600 hover:text-[#C89FA3] relative"
              >
                <ShoppingBag size={24} />
                {cartItems.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#7A8B5E] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {cartItems.reduce((sum, item) => sum + item.qty, 0)}
                  </span>
                )}
              </button>
              <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="text-slate-600 hover:text-[#C89FA3] transition-colors"
                aria-label="Ouvrir le menu"
              >
                <Menu size={24} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[110] bg-white flex flex-col md:hidden">
          <div className="flex justify-between items-center h-20 px-4 sm:px-6 border-b border-[#F0E4E5]">
            <span className="font-bold text-2xl tracking-tight text-[#5C4749]">Menu</span>
            <button 
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-slate-600 hover:text-[#C89FA3] p-2"
            >
              <X size={28} />
            </button>
          </div>
          <div className="flex flex-col p-6 space-y-6 text-xl font-medium text-slate-800">
            <a href="#menu" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#C89FA3] transition-colors">Notre Menu</a>
            <a href="#custom" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#C89FA3] transition-colors">Créez le Vôtre</a>
            <a href="#about" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#C89FA3] transition-colors">À Propos</a>
            <a href="https://servicenumerique.my.canva.site/donut-s-world" target="_blank" rel="noopener noreferrer" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#C89FA3] transition-colors">Cartes-Cadeaux</a>
            <div className="pt-6 border-t border-slate-100 flex flex-col gap-4">
              <button 
                onClick={() => { setIsMobileMenuOpen(false); setIsAdminOpen(true); }}
                className="flex items-center gap-3 text-slate-600 hover:text-[#C89FA3]"
              >
                <Lock size={20} />
                Espace Admin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2">
                <ShoppingBag size={20} className="text-[#C89FA3]" />
                Votre Panier
              </h3>
              <button onClick={() => setIsCartOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                  <ShoppingBag size={64} className="opacity-20" />
                  <p className="text-lg">Votre panier est vide</p>
                  <button 
                    onClick={() => { setIsCartOpen(false); window.location.hash = '#menu'; }}
                    className="text-[#C89FA3] font-medium hover:underline"
                  >
                    Découvrir notre menu
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {cartItems.map((item, idx) => (
                    <div key={idx} className="flex gap-4 items-center bg-slate-50 p-3 rounded-xl">
                      {item.img ? (
                        <img src={item.img} alt={item.name} className="w-16 h-16 object-cover rounded-lg" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-16 h-16 bg-[#F0E4E5] rounded-lg flex items-center justify-center text-[#C89FA3]">
                          <ImageIcon size={24} />
                        </div>
                      )}
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-800 text-sm">{item.name}</h4>
                        <p className="text-[#C89FA3] font-medium text-sm">{item.price.toLocaleString()} FCFA</p>
                      </div>
                      <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg px-2 py-1">
                        <button onClick={() => updateQty(item.name, -1)} className="text-slate-400 hover:text-[#C89FA3]">
                          <Minus size={14} />
                        </button>
                        <span className="font-medium text-sm w-4 text-center">{item.qty}</span>
                        <button onClick={() => updateQty(item.name, 1)} className="text-slate-400 hover:text-[#C89FA3]">
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-slate-100 bg-slate-50">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-slate-600 font-medium">Total</span>
                  <span className="text-2xl font-bold text-slate-900">{cartTotal.toLocaleString()} FCFA</span>
                </div>
                <button 
                  onClick={handleCheckout}
                  className="w-full bg-[#C89FA3] hover:bg-[#B58A8E] text-white py-4 rounded-xl font-bold text-lg transition-colors shadow-lg shadow-[#E6D2D4]"
                >
                  Valider la commande
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Admin Modal */}
      {isAdminOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2">
                <Lock size={20} className="text-[#C89FA3]" />
                Espace Administrateur
              </h3>
              <button 
                onClick={() => setIsAdminOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-xl"
              >
                &times;
              </button>
            </div>
            
            <div className="p-6">
              {!isAuthenticated ? (
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Mot de passe</label>
                    <input 
                      type="password" 
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#C89FA3] focus:border-[#C89FA3] outline-none transition-all"
                      placeholder="Entrez le mot de passe"
                      required
                    />
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-lg font-medium transition-colors"
                  >
                    Se connecter
                  </button>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm font-medium flex items-center gap-2 mb-6">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    Connecté en tant qu'administrateur
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                      <ImageIcon size={16} />
                      Lien de l'image personnalisée
                    </label>
                    <p className="text-xs text-slate-500 mb-2">Collez un lien Imgur ou Google Drive direct. Cette image remplacera l'image de la section "Créez le Vôtre".</p>
                    <input 
                      type="url" 
                      value={customImageUrl}
                      onChange={(e) => setCustomImageUrl(e.target.value)}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#C89FA3] focus:border-[#C89FA3] outline-none transition-all mb-3"
                      placeholder="https://imgur.com/..."
                    />
                    <button 
                      onClick={handleSaveImage}
                      className="w-full bg-[#C89FA3] hover:bg-[#B58A8E] text-white py-2.5 rounded-lg font-medium transition-colors"
                    >
                      Enregistrer l'image
                    </button>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-100">
                    <button 
                      onClick={() => {
                        setIsAuthenticated(false);
                        setAdminPassword('');
                      }}
                      className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      Se déconnecter
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-xl text-slate-800">Laissez votre avis</h3>
              <button onClick={() => setIsReviewModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-xl">&times;</button>
            </div>
            <form onSubmit={handleReviewSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Votre Prénom</label>
                <input 
                  type="text" 
                  required
                  value={newReview.name}
                  onChange={(e) => setNewReview({...newReview, name: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#C89FA3] focus:border-[#C89FA3] outline-none"
                  placeholder="Ex: Sophie L."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Pseudo (Optionnel)</label>
                <input 
                  type="text" 
                  value={newReview.handle}
                  onChange={(e) => setNewReview({...newReview, handle: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#C89FA3] focus:border-[#C89FA3] outline-none"
                  placeholder="Ex: @sophieloves"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Note</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewReview({...newReview, rating: star})}
                      className="focus:outline-none"
                    >
                      <Star 
                        className={`transition-colors ${star <= newReview.rating ? 'fill-[#C89FA3] text-[#C89FA3]' : 'text-slate-300'}`} 
                        size={24} 
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Votre message</label>
                <textarea 
                  required
                  value={newReview.text}
                  onChange={(e) => setNewReview({...newReview, text: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#C89FA3] focus:border-[#C89FA3] outline-none h-24 resize-none"
                  placeholder="Dites-nous ce que vous avez pensé de nos donuts..."
                ></textarea>
              </div>
              <button 
                type="submit"
                className="w-full bg-[#C89FA3] hover:bg-[#B58A8E] text-white py-3 rounded-xl font-bold transition-colors mt-4"
              >
                Publier mon avis
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create Donut Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-xl text-slate-800">Créez votre Donut</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-xl">&times;</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Base du donut</label>
                <select className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#C89FA3] outline-none">
                  <option>Classique</option>
                  <option>Chocolat</option>
                  <option>Vegan</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Glaçage</label>
                <select className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#C89FA3] outline-none">
                  <option>Chocolat Noir</option>
                  <option>Fraise</option>
                  <option>Caramel Beurre Salé</option>
                  <option>Vanille</option>
                  <option>Sans glaçage</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Toppings (Garnitures)</label>
                <input type="text" placeholder="Ex: Pépites de chocolat, noisettes..." className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#C89FA3] outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Instructions spéciales</label>
                <textarea placeholder="Un message personnalisé ?" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#C89FA3] outline-none" rows={3}></textarea>
              </div>
              <button 
                onClick={() => { 
                  addToCart({ name: "Donut Personnalisé", price: 3500 });
                  setIsCreateModalOpen(false); 
                }} 
                className="w-full bg-[#C89FA3] hover:bg-[#B58A8E] text-white py-3 rounded-lg font-bold transition-colors mt-4"
              >
                Ajouter au panier - 3 500 FCFA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-[1.1]">
                NOS DONUTS SONT <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C89FA3] to-[#7A8B5E]">FAITS MAISON</span> AVEC AMOUR.
              </h1>
              <p className="text-lg sm:text-xl text-slate-600 mb-8 leading-relaxed">
                Découvrez un monde de saveurs authentiques. Chaque donut est préparé chaque matin avec des ingrédients frais et beaucoup de passion. Ici pour un bon moment !
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => { window.location.hash = '#menu'; }}
                  className="bg-[#C89FA3] hover:bg-[#B58A8E] text-white px-8 py-4 rounded-full font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#C89FA3]/30 hover:shadow-[#C89FA3]/50 hover:-translate-y-1"
                >
                  Commandez Maintenant
                  <ArrowRight size={20} />
                </button>
                <button 
                  onClick={() => { window.location.hash = '#about'; }}
                  className="bg-white hover:bg-[#F9F5F6] text-[#B58A8E] border-2 border-[#E6D2D4] hover:border-[#D9B3B7] px-8 py-4 rounded-full font-bold text-lg transition-all flex items-center justify-center"
                >
                  Voir Plus
                </button>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative lg:h-[600px] flex items-center justify-center"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-[#E6D2D4] to-[#E8EBE1] rounded-full blur-3xl opacity-40 animate-pulse"></div>
              <img 
                src="https://i.imgur.com/QVK8kQh.jpg" 
                alt="Delicious donut" 
                className="relative z-10 w-full max-w-md lg:max-w-full h-auto object-cover rounded-3xl shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              
              {/* Floating badge */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-[#F0E4E5] z-20"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Star className="fill-yellow-400 text-yellow-400" size={16} />
                  <Star className="fill-yellow-400 text-yellow-400" size={16} />
                  <Star className="fill-yellow-400 text-yellow-400" size={16} />
                  <Star className="fill-yellow-400 text-yellow-400" size={16} />
                  <Star className="fill-yellow-400 text-yellow-400" size={16} />
                </div>
                <p className="font-bold text-sm text-slate-800">"Les meilleurs de la ville!"</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Customization Section */}
      <section id="custom" className="py-16 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <img 
                src={savedImageUrl || "https://i.imgur.com/EUXKwHU.jpg"} 
                alt="Custom donuts" 
                className="rounded-3xl shadow-xl w-full h-[250px] sm:h-[350px] md:h-[500px] object-cover"
                referrerPolicy="no-referrer"
              />
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl font-bold mb-6 text-slate-900">CRÉEZ LE VÔTRE</h2>
              <p className="text-2xl text-[#C89FA3] font-medium mb-6">Personnalisez Vos Donuts Comme Vous Voulez</p>
              <p className="text-slate-600 text-lg mb-8">
                Choisissez votre base, votre glaçage, et ajoutez vos garnitures préférées. Laissez libre cours à votre imagination pour créer le donut de vos rêves.
              </p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3 text-slate-700">
                  <div className="w-8 h-8 rounded-full bg-[#F0E4E5] flex items-center justify-center text-[#B58A8E] font-bold">1</div>
                  <span>Choisissez la pâte (Classique, Chocolat, Vegan)</span>
                </li>
                <li className="flex items-center gap-3 text-slate-700">
                  <div className="w-8 h-8 rounded-full bg-[#F0E4E5] flex items-center justify-center text-[#B58A8E] font-bold">2</div>
                  <span>Sélectionnez le glaçage</span>
                </li>
                <li className="flex items-center gap-3 text-slate-700">
                  <div className="w-8 h-8 rounded-full bg-[#F0E4E5] flex items-center justify-center text-[#B58A8E] font-bold">3</div>
                  <span>Ajoutez vos toppings (Pépites, Fruits, Caramel...)</span>
                </li>
              </ul>
              <button 
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-lg hover:-translate-y-1"
              >
                Commencer la création
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="py-24 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">NOTRE MENU</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">Découvrez nos classiques intemporels et nos créations du moment. Plus de produits disponibles en boutique !</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Le Classique",
                desc: "Glaçage authentique et texture moelleuse.",
                price: 2000,
                img: "https://i.imgur.com/QVK8kQh.jpg"
              },
              {
                name: "Gourmandise",
                desc: "Glaçage généreux et pépites fondantes.",
                price: 2500,
                img: "https://i.imgur.com/EUXKwHU.jpg"
              },
              {
                name: "Spécialité Maison",
                desc: "Cœur coulant et éclats croquants.",
                price: 3000,
                img: "https://i.imgur.com/aLsK2St.jpg"
              }
            ].map((donut, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow border border-[#F9F5F6] group flex flex-col"
              >
                <div className="h-64 overflow-hidden">
                  <img 
                    src={donut.img} 
                    alt={donut.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-slate-900">{donut.name}</h3>
                    <span className="text-[#C89FA3] font-bold">{donut.price.toLocaleString()} FCFA</span>
                  </div>
                  <p className="text-slate-600 mb-6 flex-1">{donut.desc}</p>
                  <button 
                    onClick={() => addToCart(donut)}
                    className="w-full py-3 rounded-xl border-2 border-slate-900 text-slate-900 font-bold hover:bg-slate-900 hover:text-white transition-colors"
                  >
                    Ajouter au panier
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <button className="text-[#C89FA3] font-bold hover:text-[#B58A8E] inline-flex items-center gap-2">
              PLUS DE PRODUITS <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="py-16 md:py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 md:mb-16">
            <h2 className="text-4xl font-extrabold text-[#5C4749] mb-4 tracking-tight">ILS EN SONT OBSÉDÉS</h2>
            <p className="text-lg text-[#B58A8E] max-w-2xl mx-auto font-medium">Rejoignez le club. Lisez ce que nos clients disent de nous.</p>
          </div>
          
          <div className="flex overflow-x-auto pb-8 snap-x snap-mandatory gap-4 md:gap-6 -mx-4 px-4 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {reviews.map((review, idx) => (
              <motion.div 
                key={`${review.name}-${idx}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="group w-[280px] sm:w-[320px] md:w-auto md:min-w-[350px] bg-[#F9F5F6] p-6 md:p-8 rounded-3xl shadow-sm border border-[#F0E4E5] snap-center flex-shrink-0 cursor-pointer hover:shadow-md transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star 
                      key={i} 
                      className="fill-[#C89FA3] text-[#C89FA3] transition-all duration-300 group-hover:scale-125 group-hover:fill-[#B58A8E] group-hover:text-[#B58A8E]" 
                      style={{ transitionDelay: `${i * 50}ms` }}
                      size={16} 
                    />
                  ))}
                </div>
                <p className="text-slate-700 mb-6 text-base md:text-lg italic">"{review.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#5C4749] font-bold shadow-sm">
                    {review.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-[#5C4749] text-sm">{review.name}</h4>
                    <span className="text-xs text-[#B58A8E]">{review.handle}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <button 
              onClick={() => setIsReviewModalOpen(true)}
              className="inline-flex items-center justify-center bg-[#F9F5F6] hover:bg-[#F0E4E5] text-[#5C4749] border border-[#E6D2D4] px-8 py-4 rounded-xl font-bold transition-all shadow-sm hover:shadow-md"
            >
              Laissez votre avis
            </button>
          </div>
        </div>
      </section>

      {/* Footer / Join Us */}
      <footer id="about" className="bg-slate-900 text-white pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <img src="https://i.imgur.com/h45feOq.png" alt="Donut's World Logo" className="h-12 w-auto bg-white/90 p-1.5 rounded-xl" referrerPolicy="no-referrer" />
                <span className="font-bold text-2xl tracking-tight">Donut's World</span>
              </div>
              <p className="text-slate-400 max-w-sm mb-8">
                Nos donuts sont faits maison avec amour. Venez nous rendre visite pour un bon moment de gourmandise.
              </p>
              <div className="flex gap-4">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-[#C89FA3] transition-colors" title="Instagram">
                  <Instagram size={20} />
                </a>
                <a href="https://wa.me/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-[#C89FA3] transition-colors" title="WhatsApp">
                  <MessageCircle size={20} />
                </a>
                <a href="tel:+" className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-[#C89FA3] transition-colors" title="Téléphone">
                  <Phone size={20} />
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-6">Liens Rapides</h4>
              <ul className="space-y-3 text-slate-400">
                <li><a href="#menu" className="hover:text-[#D9B3B7] transition-colors">Notre Menu</a></li>
                <li><a href="#custom" className="hover:text-[#D9B3B7] transition-colors">Créez le Vôtre</a></li>
                <li><a href="#about" className="hover:text-[#D9B3B7] transition-colors">À Propos</a></li>
                <li><a href="https://servicenumerique.my.canva.site/donut-s-world" target="_blank" rel="noopener noreferrer" className="hover:text-[#D9B3B7] transition-colors">Cartes-Cadeaux</a></li>
                <li><a href="#reviews" className="hover:text-[#D9B3B7] transition-colors">Avis des Clients</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-6">Rejoignez-Nous</h4>
              <p className="text-slate-400 mb-4">Inscrivez-vous à notre newsletter pour recevoir nos offres spéciales.</p>
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
                <input 
                  type="email" 
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Votre adresse email" 
                  className="bg-slate-800 text-white px-4 py-3 rounded-lg outline-none focus:ring-2 focus:ring-[#C89FA3] flex-1"
                />
                <button 
                  type="submit" 
                  className="inline-flex items-center justify-center bg-[#C89FA3] hover:bg-[#B58A8E] text-white px-6 py-3 rounded-lg font-medium transition-colors whitespace-nowrap"
                >
                  S'inscrire
                </button>
              </form>
            </div>
          </div>
          
          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm">
            <p>&copy; {new Date().getFullYear()} Donut's World. Tous droits réservés.</p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <a href="#" className="hover:text-white transition-colors">Politique de confidentialité</a>
              <a href="#" className="hover:text-white transition-colors">Conditions d'utilisation</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

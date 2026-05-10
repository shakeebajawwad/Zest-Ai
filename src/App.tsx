import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  ChefHat, 
  Heart, 
  ShoppingCart, 
  Sparkles, 
  Clock, 
  Users, 
  Flame,
  ArrowRight,
  Plus,
  X,
  RefreshCw,
  Sun,
  Moon,
  Home,
  LayoutGrid
} from 'lucide-react';
import { generateRecipe, generateRecipeImage, surpriseMe } from './services/gemini';
import { CATEGORIES, Category, Recipe } from './types';

export default function App() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [shoppingList, setShoppingList] = useState<{name: string, amount: string, checked: boolean}[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [view, setView] = useState<'home' | 'favorites' | 'shopping'>('home');
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRecipes = recipes.filter(r => 
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    r.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const savedFavs = localStorage.getItem('zest-favorites');
    const savedList = localStorage.getItem('zest-shopping');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
    if (savedList) setShoppingList(JSON.parse(savedList));
  }, []);

  useEffect(() => {
    localStorage.setItem('zest-favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('zest-shopping', JSON.stringify(shoppingList));
  }, [shoppingList]);

  const handleAddIngredient = () => {
    if (inputValue.trim() && !ingredients.includes(inputValue.trim().toLowerCase())) {
      setIngredients([...ingredients, inputValue.trim().toLowerCase()]);
      setInputValue('');
    }
  };

  const removeIngredient = (ing: string) => {
    setIngredients(ingredients.filter(i => i !== ing));
  };

  const handleGenerate = async () => {
    if (ingredients.length === 0) return;
    setIsLoading(true);
    setView('home');
    try {
      const recipe = await generateRecipe(ingredients, selectedCategory === 'All' ? undefined : selectedCategory);
      const imageUrl = await generateRecipeImage(recipe.title, recipe.description);
      const newRecipe = { ...recipe, imageUrl };
      setRecipes([newRecipe, ...recipes]);
      setSelectedRecipe(newRecipe);
    } catch (error) {
      console.error("Error generating recipe:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSurprise = async () => {
    setIsLoading(true);
    setView('home');
    try {
      const recipe = await surpriseMe();
      const imageUrl = await generateRecipeImage(recipe.title, recipe.description);
      const newRecipe = { ...recipe, imageUrl };
      setRecipes([newRecipe, ...recipes]);
      setSelectedRecipe(newRecipe);
    } catch (error) {
      console.error("Error surprising you:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = (recipe: Recipe) => {
    if (favorites.find(f => f.id === recipe.id)) {
      setFavorites(favorites.filter(f => f.id !== recipe.id));
    } else {
      setFavorites([...favorites, recipe]);
    }
  };

  const addToShoppingList = (items: {name: string, amount: string}[]) => {
    const newList = [...shoppingList];
    items.forEach(item => {
      if (!newList.find(i => i.name === item.name)) {
        newList.push({ ...item, checked: false });
      }
    });
    setShoppingList(newList);
  };

  return (
    <div className={`flex h-screen transition-colors duration-300 font-sans ${darkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-cream text-cocoa'}`}>
      
      {/* Sidebar Navigation */}
      <aside className={`hidden lg:flex w-72 flex-col p-8 border-r transition-colors ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-sand border-natural-border'}`}>
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary-500/20">
            <ChefHat size={24} />
          </div>
          <span className="text-2xl font-display font-bold tracking-tight text-primary-600">Zest AI</span>
        </div>

        <nav className="flex-1 space-y-3">
          <button 
            onClick={() => setView('home')}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl font-medium transition-all ${view === 'home' ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'text-muted hover:bg-beige hover:text-cocoa'}`}
          >
            <Home size={20} />
            Discover
          </button>
          <button 
            onClick={() => setView('favorites')}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl font-medium transition-all ${view === 'favorites' ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'text-muted hover:bg-beige hover:text-cocoa'}`}
          >
            <Heart size={20} />
            Favorites
          </button>
          <button 
            onClick={() => setView('shopping')}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl font-medium transition-all ${view === 'shopping' ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'text-muted hover:bg-beige hover:text-cocoa'}`}
          >
            <ShoppingCart size={20} />
            Shopping List
          </button>
        </nav>

        <div className={`mt-auto p-6 rounded-3xl ${darkMode ? 'bg-zinc-800' : 'bg-beige'}`}>
          <div className="flex items-center justify-between mb-4">
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Active Pantry</p>
            <LayoutGrid size={14} className="text-muted" />
          </div>
          <div className="flex flex-wrap gap-2">
            {ingredients.length > 0 ? ingredients.map(ing => (
              <span key={ing} className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${darkMode ? 'bg-zinc-700 text-zinc-400' : 'bg-white text-muted'}`}>
                {ing}
              </span>
            )) : <p className="text-xs text-muted/60">No items added</p>}
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className={`h-20 px-8 flex items-center justify-between border-b transition-colors glass-panel ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white/80 border-natural-border'}`}>
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center text-white">
              <ChefHat size={18} />
            </div>
            <span className="font-display font-bold tracking-tight text-primary-600">Zest AI</span>
          </div>

          <div className="relative w-full max-w-md mx-4 lg:mx-0">
            <Search className={`absolute left-4 top-1/2 -translate-y-1/2 ${darkMode ? 'text-zinc-500' : 'text-muted'}`} size={18} />
            <input 
              type="text" 
              placeholder="Search your recipes..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-12 pr-4 py-2.5 rounded-full text-sm outline-none transition-all focus:ring-2 focus:ring-primary-500 ${darkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-beige placeholder-muted/60'}`}
            />
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 rounded-full transition-colors ${darkMode ? 'bg-zinc-800 text-yellow-400' : 'bg-beige text-cocoa'}`}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={handleSurprise}
              className={`hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all active:scale-95 ${darkMode ? 'bg-zinc-800 border border-zinc-700' : 'bg-white border border-natural-border hover:bg-sand'}`}
            >
              Surprise Me ✨
            </button>
          </div>
        </header>

        {/* Content Viewport */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-10 space-y-10 pb-20">
          
          {view === 'home' && (
            <>
              {/* Hero Input Section */}
              <section className={`rounded-[2.5rem] p-8 lg:p-12 text-white relative overflow-hidden transition-colors ${darkMode ? 'bg-zinc-900' : 'bg-brown'}`}>
                <div className="relative z-10 w-full lg:w-2/3 space-y-6">
                  <h1 className="text-4xl lg:text-5xl font-display font-bold leading-tight">What's in your fridge today?</h1>
                  <p className={`text-lg ${darkMode ? 'text-zinc-400' : 'text-[#C7B5A3]'}`}>Enter your ingredients and our AI will craft the perfect recipe for you.</p>
                  
                  <div className="flex flex-wrap gap-2">
                    <AnimatePresence>
                      {ingredients.map(ing => (
                        <motion.span 
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          key={ing}
                          className="px-4 py-2 bg-white/10 border border-white/20 rounded-full text-xs font-medium flex items-center gap-2 backdrop-blur-sm"
                        >
                          {ing}
                          <X size={14} className="cursor-pointer hover:text-white" onClick={() => removeIngredient(ing)} />
                        </motion.span>
                      ))}
                    </AnimatePresence>
                    <div className="relative inline-block">
                      <input 
                        type="text" 
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddIngredient()}
                        placeholder="+ Add Item"
                        className="bg-white/20 border border-white/40 rounded-full px-4 py-2 text-xs font-bold outline-none placeholder-white/60 focus:bg-white/30 transition-all w-32"
                      />
                    </div>
                  </div>

                  <button 
                    onClick={handleGenerate}
                    disabled={isLoading || ingredients.length === 0}
                    className="px-10 py-4 bg-primary-500 hover:bg-primary-600 rounded-2xl font-bold transition-all shadow-xl shadow-primary-500/20 flex items-center gap-2 disabled:opacity-50"
                  >
                    {isLoading ? <RefreshCw className="animate-spin" size={20} /> : <ChefHat size={20} />}
                    Generate Recipe
                  </button>
                </div>

                <div className="absolute right-[-10%] top-[-10%] w-96 h-96 bg-primary-500/20 rounded-full blur-[100px] pointer-events-none" />
                <div className="absolute right-10 bottom-10 opacity-10 hidden lg:block">
                  <ChefHat size={200} />
                </div>
              </section>

              {/* Quick Categories */}
              <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                {['Breakfast', 'Lunch', 'Dinner', 'Healthy', 'Dessert', 'Snack'].map((cat, idx) => {
                  const icons = ['🍳', '🥗', '🍲', '🍎', '🍰', '🍟'];
                  return (
                    <motion.div 
                      whileHover={{ y: -4 }}
                      key={cat}
                      onClick={() => setSelectedCategory(cat as any)}
                      className={`p-4 rounded-2xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                        selectedCategory === cat 
                        ? 'bg-primary-500 border-primary-500 text-white shadow-lg shadow-primary-500/10' 
                        : darkMode ? 'bg-zinc-900 border-zinc-800 hover:border-primary-500/50' : 'bg-white border-natural-border hover:border-primary-500/50'
                      }`}
                    >
                      <span className="text-2xl">{icons[idx]}</span>
                      <span className="text-xs font-bold uppercase tracking-wider">{cat}</span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Recipe List */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-display font-bold">Recommended for you</h2>
                  <span className="text-sm font-medium opacity-40">AI Predicted Results</span>
                </div>

                {filteredRecipes.length === 0 && !isLoading ? (
                  <div className={`py-20 flex flex-col items-center justify-center rounded-[2.5rem] border-2 border-dashed ${darkMode ? 'border-zinc-800' : 'border-natural-border shadow-sm'}`}>
                    <Search size={48} className="text-muted/20 mb-4" />
                    <p className="text-muted">No recipes visible. Try making some above!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    <AnimatePresence mode='popLayout'>
                      {isLoading && (
                        <div className={`rounded-[2rem] aspect-[4/5] animate-pulse p-4 ${darkMode ? 'bg-zinc-900' : 'bg-white border border-natural-border'}`}>
                          <div className={`w-full aspect-square rounded-2xl mb-4 ${darkMode ? 'bg-zinc-800' : 'bg-beige'}`} />
                          <div className={`h-6 w-3/4 rounded-lg mb-2 ${darkMode ? 'bg-zinc-800' : 'bg-beige'}`} />
                          <div className={`h-4 w-1/2 rounded-lg ${darkMode ? 'bg-zinc-800' : 'bg-beige'}`} />
                        </div>
                      )}
                      {filteredRecipes.map(recipe => (
                        <motion.div 
                          layoutId={recipe.id}
                          key={recipe.id}
                          onClick={() => setSelectedRecipe(recipe)}
                          className={`group cursor-pointer rounded-[2rem] overflow-hidden border transition-all hover:shadow-2xl hover:translate-y-[-4px] ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-natural-border shadow-sm'}`}
                        >
                          <div className="aspect-square relative overflow-hidden">
                            <img 
                              src={recipe.imageUrl} 
                              alt={recipe.title} 
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute top-4 left-4">
                              <span className="px-3 py-1 bg-brown/80 backdrop-blur-md text-white text-[10px] font-bold rounded-full uppercase tracking-widest">
                                {recipe.category}
                              </span>
                            </div>
                            <button 
                              onClick={(e) => { e.stopPropagation(); toggleFavorite(recipe); }}
                              className={`absolute top-4 right-4 p-2.5 rounded-full backdrop-blur-md transition-all ${favorites.find(f => f.id === recipe.id) ? 'bg-red-500 text-white' : 'bg-white/80 text-cocoa hover:bg-white'}`}
                            >
                              <Heart size={18} fill={favorites.find(f => f.id === recipe.id) ? 'currentColor' : 'none'} />
                            </button>
                          </div>
                          <div className="p-6">
                            <h3 className="text-xl font-bold mb-2 group-hover:text-primary-500 transition-colors line-clamp-1">{recipe.title}</h3>
                            <p className="text-sm text-muted mb-4 line-clamp-2 italic">Based on: {ingredients.join(', ')}</p>
                            <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-muted">
                              <span className="flex items-center gap-1.5"><Clock size={14} className="text-primary-500" /> {recipe.cookingTime}</span>
                              <span className="flex items-center gap-1.5"><Flame size={14} className="text-primary-500" /> {recipe.calories}</span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </>
          )}

          {view === 'favorites' && (
            <div className="space-y-8">
              <h2 className="text-3xl font-display font-bold">Your Saved Recipes</h2>
              {favorites.length === 0 ? (
                <div className="text-center py-20 p-8 rounded-[2rem] border-2 border-dashed border-natural-border">
                  <Heart size={48} className="mx-auto mb-4 opacity-20" />
                  <p className="text-muted italic">You haven't saved any recipes yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {favorites.map(recipe => (
                    <motion.div 
                      key={recipe.id}
                      onClick={() => setSelectedRecipe(recipe)}
                      className={`group cursor-pointer rounded-[2rem] overflow-hidden border transition-all ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-natural-border shadow-sm'}`}
                    >
                      <div className="aspect-video relative">
                        <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(recipe); }}
                          className="absolute top-3 right-3 p-2 bg-red-500 text-white rounded-full shadow-lg"
                        >
                          <Heart size={16} fill="currentColor" />
                        </button>
                      </div>
                      <div className="p-5">
                        <h3 className="font-bold">{recipe.title}</h3>
                        <p className="text-xs text-muted uppercase font-bold tracking-widest mt-1">{recipe.category}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {view === 'shopping' && (
             <div className="max-w-2xl mx-auto space-y-8">
               <div className="flex items-center justify-between">
                 <h2 className="text-3xl font-display font-bold">Market List</h2>
                 <button 
                   onClick={() => setShoppingList([])}
                   className="text-sm font-bold text-red-500 hover:opacity-70 transition-opacity"
                 >
                   Clear All
                 </button>
               </div>
               
               {shoppingList.length === 0 ? (
                 <div className="text-center py-20 rounded-[2rem] border-2 border-dashed border-natural-border">
                   <ShoppingCart size={48} className="mx-auto mb-4 opacity-10" />
                   <p className="text-muted italic">Your list is looking a bit empty.</p>
                 </div>
               ) : (
                 <div className={`rounded-[2.5rem] p-8 border transition-colors ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-natural-border shadow-xl shadow-cocoa/5'}`}>
                   <div className="space-y-4">
                     {shoppingList.map((item, idx) => (
                       <div key={idx} className="flex items-center gap-5 group">
                         <button 
                           onClick={() => {
                             const newList = [...shoppingList];
                             newList[idx].checked = !newList[idx].checked;
                             setShoppingList(newList);
                           }}
                           className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-all ${
                             item.checked 
                             ? 'bg-green-500 border-green-500 text-white' 
                             : darkMode ? 'border-zinc-700 bg-zinc-800' : 'border-natural-border bg-sand'
                           }`}
                         >
                           {item.checked && <RefreshCw size={14} className="rotate-45" />}
                           {!item.checked && <Plus size={14} className="opacity-0 group-hover:opacity-100" />}
                         </button>
                         <div className="flex-1">
                           <p className={`font-bold transition-all ${item.checked ? 'opacity-20 line-through' : ''}`}>
                             {item.name}
                           </p>
                           <p className="text-[10px] uppercase font-bold text-muted tracking-widest">{item.amount}</p>
                         </div>
                         <button 
                           onClick={() => setShoppingList(shoppingList.filter((_, i) => i !== idx))}
                           className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-lg"
                         >
                           <X size={18} />
                         </button>
                       </div>
                     ))}
                   </div>
                 </div>
               )}
             </div>
          )}

          {/* Footer moved inside the scrollable div */}
          <footer className={`py-16 mt-20 border-t items-center justify-center flex transition-colors ${darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-500' : 'bg-sand border-natural-border text-muted/60'}`}>
            <div className="max-w-7xl mx-auto px-8 w-full">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                 <div className="flex items-center gap-3">
                   <ChefHat size={24} className="text-primary-500" />
                   <span className="font-display font-bold text-xl tracking-tight">Zest AI</span>
                 </div>
                 <p className="text-xs font-medium tracking-wide">© 2026 Zest Digital. Handcrafted for modern home cooks.</p>
                 <div className="flex items-center gap-8 text-[10px] font-bold uppercase tracking-[0.2em]">
                   <a href="#" className="hover:text-primary-500 transition-colors">Privacy</a>
                   <a href="#" className="hover:text-primary-500 transition-colors">Terms</a>
                   <a href="#" className="hover:text-primary-500 transition-colors">Support</a>
                 </div>
              </div>
            </div>
          </footer>
        </div>
      </main>

      {/* Mobile nav for bottom */}
      <nav className={`lg:hidden fixed bottom-0 left-0 right-0 h-16 flex items-center justify-around border-t z-40 px-4 transition-colors ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-natural-border'}`}>
        <button onClick={() => setView('home')} className={`flex flex-col items-center gap-0.5 ${view === 'home' ? 'text-primary-500' : 'text-muted opacity-60'}`}>
          <Home size={20} />
          <span className="text-[10px] font-bold uppercase">Discover</span>
        </button>
        <button onClick={() => setView('favorites')} className={`flex flex-col items-center gap-0.5 ${view === 'favorites' ? 'text-primary-500' : 'text-muted opacity-60'}`}>
          <Heart size={20} />
          <span className="text-[10px] font-bold uppercase">Saved</span>
        </button>
        <button onClick={() => setView('shopping')} className={`flex flex-col items-center gap-0.5 ${view === 'shopping' ? 'text-primary-500' : 'text-muted opacity-60'}`}>
          <ShoppingCart size={20} />
          <span className="text-[10px] font-bold uppercase">Market</span>
        </button>
      </nav>

      {/* Recipe Detail Modal */}
      <AnimatePresence>
        {selectedRecipe && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRecipe(null)}
              className="absolute inset-0 bg-cocoa/60 backdrop-blur-sm"
            />
            <motion.div 
              layoutId={selectedRecipe.id}
              className={`relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-[3rem] shadow-2xl transition-colors ${darkMode ? 'bg-zinc-900 text-white' : 'bg-white'}`}
            >
              <button 
                onClick={() => setSelectedRecipe(null)}
                className="absolute top-6 right-6 z-10 w-10 h-10 rounded-full bg-black/20 hover:bg-black/30 backdrop-blur-md text-white flex items-center justify-center transition-all"
              >
                <X size={20} />
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-5 h-80 lg:h-auto relative bg-beige">
                  <img 
                    src={selectedRecipe.imageUrl} 
                    alt={selectedRecipe.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-6 left-6">
                    <span className="px-3 py-1 bg-brown text-white text-[10px] font-bold rounded-full uppercase tracking-widest shadow-lg">
                      {selectedRecipe.category}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-7 p-8 lg:p-12 space-y-10">
                  <div className="space-y-3 pb-8 border-b border-natural-border dark:border-zinc-800">
                    <h2 className="text-4xl font-display font-bold leading-tight">{selectedRecipe.title}</h2>
                    <p className="text-muted italic text-lg leading-relaxed">{selectedRecipe.description}</p>
                    
                    <div className="flex flex-wrap gap-8 pt-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${darkMode ? 'bg-zinc-800' : 'bg-sand'}`}>
                          <Clock className="text-primary-500" size={18} />
                        </div>
                        <div>
                          <p className="text-[10px] text-muted uppercase font-bold tracking-widest">Prepare</p>
                          <p className="text-sm font-bold">{selectedRecipe.cookingTime}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${darkMode ? 'bg-zinc-800' : 'bg-sand'}`}>
                          <Users className="text-primary-500" size={18} />
                        </div>
                        <div>
                          <p className="text-[10px] text-muted uppercase font-bold tracking-widest">Servings</p>
                          <p className="text-sm font-bold">{selectedRecipe.servingSize}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${darkMode ? 'bg-zinc-800' : 'bg-sand'}`}>
                          <Flame className="text-primary-500" size={18} />
                        </div>
                        <div>
                          <p className="text-[10px] text-muted uppercase font-bold tracking-widest">Energy</p>
                          <p className="text-sm font-bold">{selectedRecipe.calories}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-sm font-bold uppercase tracking-widest text-muted">Ingredients</h3>
                      <button 
                        onClick={() => addToShoppingList(selectedRecipe.ingredients)}
                        className="text-xs font-bold text-primary-500 hover:opacity-70 flex items-center gap-1.5"
                      >
                        <ShoppingCart size={14} />
                        Add all to market list
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedRecipe.ingredients.map((ing, i) => (
                        <div key={i} className={`flex items-center justify-between p-4 rounded-2xl border transition-colors ${darkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-sand border-natural-border'}`}>
                          <span className="font-bold text-sm">{ing.name}</span>
                          <span className="text-[10px] uppercase font-bold text-muted">{ing.amount}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-muted mb-6">Instructions</h3>
                    <div className="space-y-8">
                      {selectedRecipe.instructions.map((step, i) => (
                        <div key={i} className="flex gap-5">
                          <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold text-xs shadow-lg shadow-primary-500/20">
                            {i < 9 ? `0${i + 1}` : i + 1}
                          </span>
                          <p className="text-sm leading-relaxed text-cocoa/80 dark:text-zinc-400 font-medium pt-1.5">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6">
                    <button 
                      onClick={() => toggleFavorite(selectedRecipe)}
                      className={`w-full py-5 rounded-[2rem] font-bold flex items-center justify-center gap-3 transition-all shadow-xl active:scale-95 ${
                        favorites.find(f => f.id === selectedRecipe.id)
                        ? 'bg-red-500 text-white shadow-red-500/20 hover:bg-red-600'
                        : darkMode ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-sand text-cocoa border border-natural-border hover:bg-beige'
                      }`}
                    >
                      <Heart size={20} fill={favorites.find(f => f.id === selectedRecipe.id) ? 'currentColor' : 'none'} />
                      {favorites.find(f => f.id === selectedRecipe.id) ? 'Successfully Saved' : 'Save to Favorites Collection'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

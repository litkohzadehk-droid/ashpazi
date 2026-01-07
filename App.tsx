
import React, { useState, useEffect, useRef } from 'react';
import { generateRecipeFromIngredients, analyzeIngredientsFromImage, getChefAdvice } from './services/geminiService';
import { Recipe, AppView, ChatMessage } from './types';
import RecipeCard from './components/RecipeCard';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('explore');
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [recipeResult, setRecipeResult] = useState<Recipe | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChefOpen, setIsChefOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const addIngredient = () => {
    if (inputValue.trim()) {
      setIngredients([...ingredients, inputValue.trim()]);
      setInputValue('');
    }
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleGenerate = async () => {
    if (ingredients.length === 0) return;
    setLoading(true);
    try {
      const recipe = await generateRecipeFromIngredients(ingredients);
      setRecipeResult(recipe);
    } catch (error) {
      console.error(error);
      alert("خطا در تولید دستور پخت. لطفا دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      setLoading(true);
      try {
        const detected = await analyzeIngredientsFromImage(base64);
        setIngredients([...new Set([...ingredients, ...detected])]);
        setView('generate');
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg: ChatMessage = { role: 'user', content: chatInput };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput('');
    
    try {
      const response = await getChefAdvice(chatInput, chatHistory);
      setChatHistory(prev => [...prev, { role: 'model', content: response }]);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30 px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-orange-500 p-2 rounded-xl">
             <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-800">سرآشپز <span className="text-orange-500">جمنای</span></h1>
        </div>
        <div className="hidden md:flex gap-8 text-sm font-medium text-gray-500">
          <button onClick={() => setView('explore')} className={view === 'explore' ? 'text-orange-500' : ''}>کاوش</button>
          <button onClick={() => setView('generate')} className={view === 'generate' ? 'text-orange-500' : ''}>آشپز هوشمند</button>
          <button onClick={() => setView('scanner')} className={view === 'scanner' ? 'text-orange-500' : ''}>اسکنر غذا</button>
        </div>
        <div className="flex gap-2">
           <button className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
           </button>
           <button className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 relative">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
             <span className="absolute top-2 left-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
           </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {view === 'explore' && (
          <div className="space-y-8">
            <div className="bg-orange-500 rounded-3xl p-8 text-white relative overflow-hidden flex flex-col md:flex-row items-center gap-8">
              <div className="relative z-10 flex-1 space-y-4">
                <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">آشپزی حرفه‌ای با <br/>هوش مصنوعی</h2>
                <p className="text-orange-100 text-lg">هر چیزی که توی یخچال داری رو در چند ثانیه به یه غذای خوشمزه تبدیل کن.</p>
                <button onClick={() => setView('generate')} className="bg-white text-orange-500 px-6 py-3 rounded-xl font-bold hover:bg-orange-50 transition-colors shadow-lg">شروع آشپزی</button>
              </div>
              <div className="flex-1 hidden md:block">
                <img src="https://picsum.photos/seed/cooking/400/300" className="rounded-2xl shadow-2xl -rotate-2" alt="Hero" />
              </div>
            </div>

            <section>
              <div className="flex items-center justify-between mb-6">
                 <h3 className="text-2xl font-bold text-gray-800">دستور پخت‌های محبوب</h3>
                 <button className="text-orange-500 font-semibold text-sm">مشاهده همه</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <RecipeCard 
                    key={i} 
                    recipe={{
                      title: i === 1 ? "قرمه سبزی" : i === 2 ? "زرشک پلو با مرغ" : "کشک بادمجان",
                      description: i === 1 ? "خورشت اصیل ایرانی با سبزیجات معطر و لیمو عمانی." : i === 2 ? "غذای مجلسی ایرانی با عطر زعفران و زرشک." : "پیش‌غذای سنتی و لذیذ با گردو و نعنا داغ.",
                      ingredients: i === 1 
                        ? [{name: "سبزی قرمه", amount: "500 گرم"}, {name: "گوشت", amount: "300 گرم"}, {name: "لوبیا قرمز", amount: "1 پیمانه"}]
                        : i === 2 
                          ? [{name: "برنج", amount: "3 پیمانه"}, {name: "مرغ", amount: "4 تکه"}, {name: "زرشک", amount: "1 پیمانه"}]
                          : [{name: "بادمجان", amount: "4 عدد"}, {name: "کشک", amount: "1 پیمانه"}],
                      instructions: [],
                      prepTime: "20 دقیقه",
                      cookTime: i === 1 ? "3 ساعت" : "1.5 ساعت",
                      difficulty: i === 1 ? "سخت" : i === 2 ? "متوسط" : "آسان"
                    }} 
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {view === 'generate' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">مواد اولیه‌ت چیه؟</h2>
              <p className="text-gray-500 text-sm mb-6">مواد رو دستی وارد کن یا از اسکنر استفاده کن تا خودکار شناسایی بشن.</p>
              
              <div className="flex gap-2 mb-6">
                <input 
                  type="text" 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addIngredient()}
                  placeholder="مثلاً: گوجه، تخم مرغ، پیاز"
                  className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-orange-200"
                />
                <button 
                  onClick={addIngredient}
                  className="bg-orange-500 text-white px-6 py-3 rounded-xl font-bold"
                >
                  افزودن
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-8 min-h-[100px] border-2 border-dashed border-gray-100 rounded-xl p-4">
                {ingredients.length === 0 && <span className="text-gray-400 italic text-sm m-auto">هنوز ماده‌ای اضافه نشده...</span>}
                {ingredients.map((ing, idx) => (
                  <span key={idx} className="bg-orange-50 text-orange-600 px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2 group">
                    {ing}
                    <button onClick={() => removeIngredient(idx)} className="hover:text-red-500">×</button>
                  </span>
                ))}
              </div>

              <button 
                onClick={handleGenerate}
                disabled={ingredients.length === 0 || loading}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                  loading ? 'bg-gray-300 text-gray-500' : 'bg-orange-500 text-white shadow-lg shadow-orange-100 hover:bg-orange-600'
                }`}
              >
                {loading ? 'در حال مشورت با سرآشپز...' : 'پیشنهاد دستور پخت هوشمند'}
              </button>
            </div>

            <div className="min-h-[500px]">
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center space-y-4 animate-pulse">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                    <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                  <p className="text-gray-500 font-medium">در حال طراحی یه غذای خوشمزه...</p>
                </div>
              ) : recipeResult ? (
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                   <div className="flex justify-between items-start">
                     <h2 className="text-3xl font-extrabold text-gray-800">{recipeResult.title}</h2>
                     <button className="text-orange-500 p-2 hover:bg-orange-50 rounded-lg">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
                     </button>
                   </div>
                   <p className="text-gray-600 italic">{recipeResult.description}</p>
                   
                   <div className="grid grid-cols-3 gap-4 py-4 border-y border-gray-50">
                      <div className="text-center">
                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">آماده‌سازی</p>
                        <p className="font-bold text-gray-800">{recipeResult.prepTime}</p>
                      </div>
                      <div className="text-center border-x border-gray-50">
                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">پخت</p>
                        <p className="font-bold text-gray-800">{recipeResult.cookTime}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">کالری</p>
                        <p className="font-bold text-gray-800">{recipeResult.calories || 'نامشخص'}</p>
                      </div>
                   </div>

                   <div>
                     <h3 className="font-bold text-lg mb-3">مواد لازم</h3>
                     <ul className="space-y-2">
                        {recipeResult.ingredients.map((ing, i) => (
                          <li key={i} className="flex justify-between text-gray-600 border-b border-gray-50 pb-1">
                            <span>{ing.name}</span>
                            <span className="font-medium">{ing.amount}</span>
                          </li>
                        ))}
                     </ul>
                   </div>

                   <div>
                     <h3 className="font-bold text-lg mb-3">دستور پخت</h3>
                     <ol className="space-y-4">
                        {recipeResult.instructions.map((step, i) => (
                          <li key={i} className="flex gap-4">
                            <span className="flex-shrink-0 w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-bold">{i+1}</span>
                            <span className="text-gray-700">{step}</span>
                          </li>
                        ))}
                     </ol>
                   </div>
                </div>
              ) : (
                <div className="h-full bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center p-12 text-center text-gray-400">
                   <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                   <p className="text-lg font-medium">دستور پخت شما اینجا نمایش داده میشه.</p>
                   <p className="text-sm">چند تا ماده غذایی اضافه کن و منتظر جادو باش!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'scanner' && (
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-gray-800">اسکنر هوشمند مواد غذایی</h2>
              <p className="text-gray-500">از مواد غذایی یا داخل یخچالت عکس بگیر، ما همه چیز رو برات شناسایی می‌کنیم.</p>
            </div>
            
            <div className="aspect-square w-full bg-white rounded-3xl border-2 border-dashed border-orange-200 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
               <input 
                 type="file" 
                 accept="image/*" 
                 capture="environment"
                 onChange={handleImageUpload}
                 className="absolute inset-0 opacity-0 cursor-pointer z-10"
               />
               <div className="bg-orange-50 p-6 rounded-full mb-4">
                  <svg className="w-12 h-12 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
               </div>
               <h3 className="text-xl font-bold text-gray-800">لمس برای اسکن</h3>
               <p className="text-gray-400 mt-2">عکس بگیر یا از گالری انتخاب کن</p>
               
               {loading && (
                 <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                    <div className="flex flex-col items-center">
                       <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                       <p className="font-bold text-orange-500">در حال شناسایی مواد...</p>
                    </div>
                 </div>
               )}
            </div>
          </div>
        )}
      </main>

      {/* Floating Chat Chef */}
      <div className={`fixed bottom-24 right-auto left-4 md:right-auto md:left-8 z-50 md:bottom-8 transition-all duration-300 ${isChefOpen ? 'w-[90vw] md:w-96' : 'w-16'}`}>
        {isChefOpen ? (
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col h-[500px]">
            <div className="p-4 border-b border-gray-50 flex items-center justify-between bg-orange-500 rounded-t-3xl text-white">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center font-bold">👨‍🍳</div>
                <span className="font-bold">سوال از سرآشپز</span>
              </div>
              <button onClick={() => setIsChefOpen(false)} className="text-white hover:bg-white/10 p-1 rounded-full">×</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {chatHistory.length === 0 && (
                <p className="text-center text-gray-400 text-sm mt-8">هر سوالی راجع به آشپزی داری بپرس! جایگزین مواد، تکنیک‌ها یا دستور پخت.</p>
              )}
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm ${
                    msg.role === 'user' ? 'bg-orange-500 text-white rounded-tr-none' : 'bg-white text-gray-700 shadow-sm border border-gray-100 rounded-tl-none'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <div className="p-4 border-t border-gray-50 bg-white rounded-b-3xl">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  placeholder="سوالت رو بپرس..."
                  className="flex-1 text-sm bg-gray-100 border-none rounded-xl px-4 py-2"
                />
                <button 
                  onClick={handleSendChat}
                  className="bg-orange-500 text-white p-2 rounded-xl"
                >
                  <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button 
            onClick={() => setIsChefOpen(true)}
            className="w-16 h-16 bg-orange-500 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-105 transition-transform"
          >
            <span className="text-2xl">👨‍🍳</span>
          </button>
        )}
      </div>

      {/* Mobile Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-8 py-3 flex justify-between md:hidden z-40">
        <button onClick={() => setView('explore')} className={`p-2 ${view === 'explore' ? 'text-orange-500' : 'text-gray-400'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
        </button>
        <button onClick={() => setView('generate')} className={`p-2 ${view === 'generate' ? 'text-orange-500' : 'text-gray-400'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10" /></svg>
        </button>
        <button onClick={() => setView('scanner')} className={`p-2 ${view === 'scanner' ? 'text-orange-500' : 'text-gray-400'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
        </button>
      </nav>
    </div>
  );
};

export default App;

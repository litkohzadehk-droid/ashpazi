
import React from 'react';
import { Recipe } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
  onSave?: () => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onSave }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-orange-50 overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div className="h-48 bg-orange-100 flex items-center justify-center relative">
         <img 
            src={`https://picsum.photos/seed/${recipe.title}/600/400`} 
            alt={recipe.title} 
            className="w-full h-full object-cover opacity-90"
         />
         <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-orange-600 shadow-sm">
            {recipe.difficulty}
         </div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-2">{recipe.title}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{recipe.description}</p>
        
        <div className="flex items-center gap-4 mb-4 text-xs font-medium text-gray-500">
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            آماده‌سازی: {recipe.prepTime}
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z" /></svg>
            پخت: {recipe.cookTime}
          </div>
        </div>

        <div className="space-y-2 mb-6">
          <h4 className="text-sm font-semibold text-gray-700">مواد لازم:</h4>
          <ul className="text-xs text-gray-600 grid grid-cols-2 gap-x-2">
            {recipe.ingredients.slice(0, 4).map((ing, idx) => (
              <li key={idx} className="flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-orange-400"></span>
                {ing.name}
              </li>
            ))}
            {recipe.ingredients.length > 4 && <li>+ {recipe.ingredients.length - 4} مورد دیگر</li>}
          </ul>
        </div>

        <button 
          onClick={onSave}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-orange-100"
        >
          مشاهده دستور کامل
        </button>
      </div>
    </div>
  );
};

export default RecipeCard;

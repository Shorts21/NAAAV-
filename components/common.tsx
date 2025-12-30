
import React, { ReactNode, useState, useRef, useEffect } from 'react';
import { cn } from '../utils';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { SunIcon, MoonIcon, ChevronDownIcon } from './icons';

// Tooltip Component
export const Tooltip: React.FC<{ text: string; children: ReactNode; position?: 'top' | 'bottom' }> = ({ text, children, position = 'top' }) => {
    return (
        <div className="relative group flex items-center">
            {children}
            <div className={cn(
                "absolute left-1/2 -translate-x-1/2 px-2 py-1 bg-slate-900/90 dark:bg-slate-800/95 backdrop-blur-sm text-white text-[10px] font-black uppercase tracking-widest rounded-md opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap z-[100] shadow-2xl border border-white/10 scale-90 group-hover:scale-100",
                position === 'top' ? "bottom-full mb-2" : "top-full mt-2"
            )}>
                {text}
                <div className={cn(
                    "absolute left-1/2 -translate-x-1/2 border-4 border-transparent",
                    position === 'top' ? "top-full border-t-slate-900/90 dark:border-t-slate-800/95" : "bottom-full border-b-slate-900/90 dark:border-b-slate-800/95"
                )}></div>
            </div>
        </div>
    );
};

// Language Selector Component (Premium Custom Version)
export const LanguageSelector: React.FC<{ className?: string }> = ({ className }) => {
    const { language, setLanguage } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const languages = [
        { code: 'pt', label: 'Português', flag: '🇧🇷' },
        { code: 'en', label: 'English', flag: '🇺🇸' },
        { code: 'es', label: 'Español', flag: '🇪🇸' }
    ];

    const currentLang = languages.find(l => l.code === language) || languages[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className={cn("relative", className)} ref={containerRef}>
            <Tooltip text="Alterar Idioma">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 border border-slate-100 dark:border-slate-700 transition-all group"
                >
                    <span className="text-lg leading-none">{currentLang.flag}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 group-hover:text-emerald-600">
                        {currentLang.code}
                    </span>
                    <ChevronDownIcon className={cn("w-3 h-3 text-slate-400 transition-transform", isOpen && "rotate-180")} />
                </button>
            </Tooltip>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-[200] animate-fade-in-up">
                    <div className="py-2">
                        {languages.map((lang) => (
                            <button
                                key={lang.code}
                                onClick={() => {
                                    setLanguage(lang.code as any);
                                    setIsOpen(false);
                                }}
                                className={cn(
                                    "w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors",
                                    language === lang.code 
                                        ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 font-bold"
                                        : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                                )}
                            >
                                <span className="text-lg leading-none">{lang.flag}</span>
                                <span className="text-xs uppercase tracking-widest font-black">{lang.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// Theme Toggle Component
export const ThemeToggle: React.FC<{ className?: string }> = ({ className }) => {
    const { theme, toggleTheme } = useTheme();
    return (
        <Tooltip text={theme === 'light' ? "Modo Escuro" : "Modo Claro"}>
            <button
                onClick={toggleTheme}
                className={cn("p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300", className)}
            >
                {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>
        </Tooltip>
    );
};

// Button Component
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger';
    children: ReactNode;
}
export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className = '', ...props }) => {
    const baseClasses = 'px-4 py-3 rounded-lg font-semibold text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
    const variantClasses = {
        primary: 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 dark:bg-emerald-700 dark:hover:bg-emerald-600',
        secondary: 'bg-gray-500 hover:bg-gray-600 focus:ring-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500',
        danger: 'bg-red-600 hover:bg-red-700 focus:ring-red-500 dark:bg-red-700 dark:hover:bg-red-600',
    };
    return (
        <button className={cn(baseClasses, variantClasses[variant], className)} {...props}>
            {children}
        </button>
    );
};

// TabButton Component
interface TabButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    isActive: boolean;
    onClick: () => void;
    children: ReactNode;
    icon: ReactNode;
}
export const TabButton: React.FC<TabButtonProps> = ({ isActive, onClick, children, icon, ...props }) => {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-all duration-200",
                isActive
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-gray-500 hover:bg-emerald-50 hover:text-emerald-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-emerald-400'
            )}
            {...props}
        >
            {icon}
            <span>{children}</span>
        </button>
    );
};


// Card Component
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    className?: string;
}
export const Card: React.FC<CardProps> = ({ children, className = '', ...props }) => {
    return (
        <div className={cn("bg-white dark:bg-dark-card rounded-xl shadow-lg overflow-hidden border border-gray-100 dark:border-dark-border", className)} {...props}>
            {children}
        </div>
    );
};
// Fix: removed duplicated div tag which caused syntax error
export const CardContent: React.FC<CardProps> = ({ children, className = '', ...props }) => {
    return <div className={cn("p-6 text-gray-800 dark:text-gray-100", className)} {...props}>{children}</div>;
}


// Input Component
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
}
export const Input: React.FC<InputProps> = ({ label, id, className, ...props }) => {
    return (
        <div>
            {label && <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>}
            <input 
                id={id} 
                className={cn(
                    "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-colors placeholder-gray-400 dark:placeholder-gray-500",
                    className
                )} 
                {...props} 
            />
        </div>
    );
};


// Select Component
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    children: ReactNode;
}
export const Select: React.FC<SelectProps> = ({ label, id, children, className, ...props }) => {
     return (
        <div>
            {label && <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>}
            <select 
                id={id} 
                className={cn(
                    "w-full px-3 py-2 border border-gray-300 bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm",
                    className
                )} 
                {...props}
            >
                {children}
            </select>
        </div>
    );
};

// Spinner Component
export const Spinner: React.FC = () => {
    return (
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 dark:border-emerald-400"></div>
    );
};

// Modal Component
interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    size?: 'md' | 'lg' | 'xl';
}
export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md' }) => {
    if (!isOpen) return null;
    const sizeClasses = {
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl'
    };
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center backdrop-blur-sm">
            <div className={`bg-white dark:bg-dark-card rounded-lg shadow-xl w-full m-4 ${sizeClasses[size]}`}>
                <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                <div className="p-4 text-gray-800 dark:text-gray-200">{children}</div>
            </div>
        </div>
    );
};

// StatCard Component
interface StatCardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
}
export const StatCard: React.FC<StatCardProps> = ({ title, value, icon }) => {
    return (
        <Card className="flex items-center p-4 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:border-l-4 hover:border-l-emerald-500 cursor-default">
            <div className="p-3 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 mr-4">
                {icon}
            </div>
            <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white">{value}</p>
            </div>
        </Card>
    );
};

// ConfidenceBar Component
interface ConfidenceBarProps {
  value: number; // 0 to 1
  label?: string;
}
export const ConfidenceBar: React.FC<ConfidenceBarProps> = ({ value, label = "Confiança" }) => {
  const percentage = (value * 100).toFixed(1);
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <span className="text-lg font-semibold text-emerald-700 dark:text-emerald-400">{percentage}%</span>
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
        <div
          className="bg-emerald-500 dark:bg-emerald-400 h-4 rounded-full transition-all duration-500"
          style={{ width: `${value * 100}%` }}
        ></div>
      </div>
    </div>
  );
};

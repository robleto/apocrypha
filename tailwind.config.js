/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary canvas
        void: {
          950: '#06030a',
          900: '#0c0812',
          800: '#14101e',
          700: '#1e1830',
          600: '#2a2245',
        },
        // Gold — divine / good
        divine: {
          DEFAULT: '#D4AF37',
          light: '#F0D060',
          dark: '#8B6914',
          glow: '#FFE066',
        },
        // Crimson — evil / dark
        infernal: {
          DEFAULT: '#8B1A1A',
          light: '#C0392B',
          dark: '#4A0E0E',
          glow: '#FF3333',
        },
        // Blue — neutral / cosmic
        ethereal: {
          DEFAULT: '#1E3A5F',
          light: '#3B82C4',
          dark: '#0D1F3C',
          glow: '#60A5FA',
        },
        // Purple — ambiguous
        arcane: {
          DEFAULT: '#4A1D6E',
          light: '#9333EA',
          dark: '#2D0D45',
          glow: '#C084FC',
        },
        // Bone/ivory text
        parchment: {
          DEFAULT: '#E8DCC8',
          light: '#F5EDD8',
          dark: '#C4B89A',
          muted: '#8B7D6B',
        },
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        body: ['Cormorant Garant', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'Courier New', 'monospace'],
      },
      backgroundImage: {
        'void-gradient': 'radial-gradient(ellipse at top, #14101e 0%, #06030a 70%)',
        'card-good': 'linear-gradient(135deg, rgba(212,175,55,0.08) 0%, rgba(6,3,10,0.95) 100%)',
        'card-evil': 'linear-gradient(135deg, rgba(139,26,26,0.12) 0%, rgba(6,3,10,0.95) 100%)',
        'card-neutral': 'linear-gradient(135deg, rgba(30,58,95,0.1) 0%, rgba(6,3,10,0.95) 100%)',
        'card-ambiguous': 'linear-gradient(135deg, rgba(74,29,110,0.1) 0%, rgba(6,3,10,0.95) 100%)',
        'card-unknown': 'linear-gradient(135deg, rgba(75,85,99,0.08) 0%, rgba(6,3,10,0.95) 100%)',
      },
      boxShadow: {
        'divine': '0 0 20px rgba(212,175,55,0.3), 0 0 60px rgba(212,175,55,0.1)',
        'infernal': '0 0 20px rgba(192,57,43,0.3), 0 0 60px rgba(192,57,43,0.1)',
        'ethereal': '0 0 20px rgba(59,130,196,0.3), 0 0 60px rgba(59,130,196,0.1)',
        'arcane': '0 0 20px rgba(147,51,234,0.3), 0 0 60px rgba(147,51,234,0.1)',
        'card': '0 2px 20px rgba(0,0,0,0.6)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.8)',
      },
      animation: {
        'shimmer': 'shimmer 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        'star-drift': 'starDrift 20s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%, 100%': { opacity: '0.7' },
          '50%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 10px currentColor' },
          '50%': { boxShadow: '0 0 25px currentColor, 0 0 50px currentColor' },
        },
        starDrift: {
          from: { transform: 'translateY(0)' },
          to: { transform: 'translateY(-100px)' },
        },
      },
    },
  },
  plugins: [],
}

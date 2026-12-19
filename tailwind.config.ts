/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      colors: {
        // Brand colors
        gold: {
          50: '#faf6ee',
          100: '#f1e8d3',
          200: '#e3d1a8',
          300: '#d2b57a',
          400: '#c0a062',
          500: '#a98a4f',
          600: '#8c713c',
          700: '#6f5a30',
          800: '#574627',
          900: '#463823',
          950: '#271f12',
        },
        charcoal: {
          50: '#f3f6f4',
          100: '#e2e9e5',
          200: '#c5d3cb',
          300: '#96aca0',
          400: '#688275',
          500: '#476053',
          600: '#324a3f',
          700: '#20382d',
          800: '#162a21',
          900: '#0f1e17',
          950: '#0a1510',
        },
        // Warm stone neutrals (ivory/cream) replace the default cool greys
        gray: {
          50: '#faf7f2',
          100: '#f3eee5',
          200: '#e7dfd1',
          300: '#d3c9b6',
          400: '#a89d89',
          500: '#7a7164',
          600: '#5b5348',
          700: '#433d34',
          800: '#2b2823',
          900: '#1a1815',
          950: '#0e0d0b',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        shimmer: 'shimmer 2s linear infinite',
        float: 'float 3s ease-in-out infinite',
        'fade-in': 'fade-in 0.6s ease-out',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #b8975a 0%, #a07f45 50%, #85692f 100%)',
        'dark-gradient': 'linear-gradient(135deg, #0a1510 0%, #162a21 100%)',
        'luxury-gradient': 'linear-gradient(135deg, #0a1510 0%, #20382d 50%, #0a1510 100%)',
        'hero-overlay': 'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.7) 100%)',
      },
      boxShadow: {
        gold: '0 0 20px rgba(169, 138, 79, 0.30)',
        'gold-lg': '0 0 40px rgba(169, 138, 79, 0.40)',
        luxury: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
        glass: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

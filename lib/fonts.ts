export interface FontOption {
  label: string;
  value: string;
  google?: string;
}

export const FONTS: FontOption[] = [
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: "'Times New Roman', serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
  { label: "Verdana", value: "Verdana, sans-serif" },
  { label: "Tahoma", value: "Tahoma, sans-serif" },
  { label: "Trebuchet MS", value: "'Trebuchet MS', sans-serif" },
  { label: "Comic Sans MS", value: "'Comic Sans MS', cursive" },
  { label: "Impact", value: "Impact, sans-serif" },
  { label: "Palatino", value: "'Palatino Linotype', serif" },
  { label: "Garamond", value: "Garamond, serif" },
  { label: "Book Antiqua", value: "'Book Antiqua', serif" },
  { label: "Roboto", value: "'Roboto', sans-serif", google: "Roboto:wght@400;500;700" },
  { label: "Open Sans", value: "'Open Sans', sans-serif", google: "Open+Sans:wght@400;600;700" },
  { label: "Lato", value: "'Lato', sans-serif", google: "Lato:wght@400;700" },
  { label: "Montserrat", value: "'Montserrat', sans-serif", google: "Montserrat:wght@400;600;700" },
  { label: "Poppins", value: "'Poppins', sans-serif", google: "Poppins:wght@400;600;700" },
  { label: "Playfair Display", value: "'Playfair Display', serif", google: "Playfair+Display:wght@400;700" },
  { label: "Merriweather", value: "'Merriweather', serif", google: "Merriweather:wght@400;700" },
  { label: "Oswald", value: "'Oswald', sans-serif", google: "Oswald:wght@400;600" },
  { label: "Raleway", value: "'Raleway', sans-serif", google: "Raleway:wght@400;700" },
  { label: "Nunito", value: "'Nunito', sans-serif", google: "Nunito:wght@400;700" },
  { label: "Inter", value: "'Inter', sans-serif", google: "Inter:wght@400;600;700" },
  { label: "Lora", value: "'Lora', serif", google: "Lora:wght@400;700" },
  { label: "PT Serif", value: "'PT Serif', serif", google: "PT+Serif:wght@400;700" },
  { label: "Dancing Script", value: "'Dancing Script', cursive", google: "Dancing+Script:wght@400;700" },
  { label: "Pacifico", value: "'Pacifico', cursive", google: "Pacifico" },
  { label: "Bebas Neue", value: "'Bebas Neue', sans-serif", google: "Bebas+Neue" },
  { label: "Quicksand", value: "'Quicksand', sans-serif", google: "Quicksand:wght@400;700" },
  { label: "Work Sans", value: "'Work Sans', sans-serif", google: "Work+Sans:wght@400;600" },
  { label: "Rubik", value: "'Rubik', sans-serif", google: "Rubik:wght@400;700" },
  { label: "Caveat", value: "'Caveat', cursive", google: "Caveat:wght@400;700" },
];

export const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?" +
  FONTS.filter((f) => f.google)
    .map((f) => `family=${f.google}`)
    .join("&") +
  "&display=swap";

import React, { useState } from "react";

interface Poster {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  image: string;
  status: string;
}

interface PosterModalProps {
  posters: Poster[];
  onClose: () => void;
}

const PosterModal: React.FC<PosterModalProps> = ({ posters, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleClose = () => {
    if (currentIndex + 1 < posters.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onClose();
    }
  };

  if (posters.length === 0) return null;

  const currentPoster = posters[currentIndex];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[1000] p-4">
      <div className="relative max-w-[95vw] max-h-[95vh] flex items-center justify-center">
        {/* Minimal but highly visible close button */}
        <button
          onClick={handleClose}
          aria-label="Next poster or close"
          className="absolute top-3 right-3 w-12 h-12 flex items-center justify-center rounded-full 
                     bg-white/90 backdrop-blur-sm text-gray-900 shadow-xl border-2 border-white/80
                     hover:bg-white hover:shadow-2xl hover:scale-105 active:scale-95
                     transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-white/60 z-20"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Poster Image - No container/border */}
        <img
          src={currentPoster.image}
          alt={currentPoster.title}
          className="max-w-[95vw] max-h-[95vh] object-contain rounded-xl shadow-2xl"
          loading="lazy"
        />
      </div>
    </div>
  );
};

export default PosterModal;

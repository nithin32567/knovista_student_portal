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
      // No more posters to show, call parent's onClose callback
      onClose();
    }
  };

  if (posters.length === 0) return null;

  const currentPoster = posters[currentIndex];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="relative bg-white rounded-lg max-w-lg w-full p-4 shadow-lg">
        <button
          onClick={handleClose}
          aria-label="Close"
          className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center rounded-full bg-white text-gray-800 border border-gray-200 shadow-md hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-2xl"
        >
          &times;
        </button>
        <img
          src={currentPoster.image}
          alt={currentPoster.title}
          className="w-full h-auto max-h-[500px] rounded"
        />
        <h3 className="mt-4 text-center font-semibold">{currentPoster.title}</h3>
      </div>
    </div>
  );
};

export default PosterModal;

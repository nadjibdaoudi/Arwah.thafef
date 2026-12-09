import { useMemo, useRef, type CSSProperties } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { calculateCharacterRange } from '../utils/portfolioMath';

interface AnimatedCharProps {
  char: string;
  progress: MotionValue<number>;
  range: [number, number];
}

function AnimatedChar({ char, progress, range }: AnimatedCharProps) {
  const opacity = useTransform(progress, range, [0.2, 1]);

  return (
    <span className="relative inline-block">
      <span aria-hidden="true" className="opacity-0 select-none">
        {char}
      </span>
      <motion.span
        aria-hidden="true"
        style={{ opacity }}
        className="absolute left-0 top-0"
      >
        {char}
      </motion.span>
    </span>
  );
}

interface AnimatedTextProps {
  text: string;
  className?: string;
  style?: CSSProperties;
}

export function AnimatedText({ text, className = '', style }: AnimatedTextProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.2'],
  });

  const { words, totalChars } = useMemo(() => {
    const splitWords = text.split(' ');
    let runningIndex = 0;
    const mapped = splitWords.map((word) => {
      const chars = Array.from(word).map((char) => {
        const index = runningIndex;
        runningIndex += 1;
        return { char, index };
      });
      return chars;
    });
    return { words: mapped, totalChars: runningIndex };
  }, [text]);

  return (
    <p
      ref={containerRef}
      aria-label={text}
      className={className}
      style={style}
    >
      {words.map((wordChars, wordIdx) => (
        <span key={wordIdx} className="inline-block whitespace-nowrap">
          {wordChars.map(({ char, index }) => (
            <AnimatedChar
              key={index}
              char={char}
              progress={scrollYProgress}
              range={calculateCharacterRange(index, totalChars)}
            />
          ))}
          {wordIdx < words.length - 1 && (
            <span aria-hidden="true" className="inline-block">
              &nbsp;
            </span>
          )}
        </span>
      ))}
    </p>
  );
}

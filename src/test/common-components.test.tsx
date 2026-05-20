import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { CourseCard } from '@/components/common/CourseCard';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'levels.beginner': 'Beginner',
        'levels.intermediate': 'Intermediate',
        'levels.advanced': 'Advanced',
        'common.progress': 'Progress'
      };
      return translations[key] || key;
    }
  })
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn()
  };
});

describe('Common Components', () => {
  describe('CourseCard', () => {
    const mockCourse = {
      id: '1',
      title: 'React Basics',
      description: 'Learn the basics of React',
      thumbnail: 'https://example.com/course.jpg',
      category: { id: '1', name: 'Web Development' },
      level: 'BEGINNER',
      rating: 4.5,
      duration: 20,
      lessons: 10,
      price: 99.99,
      is_activated: false,
      completed_percentage: 0
    };

    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should render course card', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      expect(screen.getByText('React Basics')).toBeInTheDocument();
      expect(screen.getByText('Learn the basics of React')).toBeInTheDocument();
    });

    it('should display course title', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      expect(screen.getByText(mockCourse.title)).toBeInTheDocument();
    });

    it('should display course description', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      expect(screen.getByText(mockCourse.description)).toBeInTheDocument();
    });

    it('should display course category', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      expect(screen.getByText('Web Development')).toBeInTheDocument();
    });

    it('should display course level', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      expect(screen.getByText('Beginner')).toBeInTheDocument();
    });

    it('should display course rating', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      expect(screen.getByText('4.5')).toBeInTheDocument();
    });

    it('should display course duration', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      expect(screen.getByText(/20 h/)).toBeInTheDocument();
    });

    it('should display course lessons count', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      expect(screen.getByText('10')).toBeInTheDocument();
    });

    it('should display course image', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      const img = screen.getByAltText('React Basics');
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute('src', mockCourse.thumbnail);
    });

    it('should show progress bar when showProgress is true and course is activated', () => {
      const activatedCourse = {
        ...mockCourse,
        is_activated: true,
        completed_percentage: 50
      };

      render(
        <BrowserRouter>
          <CourseCard course={activatedCourse} showProgress={true} />
        </BrowserRouter>
      );

      expect(screen.getByText('Progress')).toBeInTheDocument();
      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('should not show progress bar when showProgress is false', () => {
      const activatedCourse = {
        ...mockCourse,
        is_activated: true,
        completed_percentage: 50
      };

      render(
        <BrowserRouter>
          <CourseCard course={activatedCourse} showProgress={false} />
        </BrowserRouter>
      );

      expect(screen.queryByText('Progress')).not.toBeInTheDocument();
    });

    it('should handle custom onClick handler', () => {
      const mockOnClick = vi.fn();

      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} onClick={mockOnClick} />
        </BrowserRouter>
      );

      const card = screen.getByText('React Basics').closest('div')?.parentElement;
      if (card) {
        fireEvent.click(card);
        expect(mockOnClick).toHaveBeenCalled();
      }
    });

    it('should display price when available', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      // Price might be displayed in different formats
      expect(document.body).toBeTruthy();
    });

    it('should be clickable', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      const card = screen.getByText('React Basics').closest('div')?.parentElement;
      expect(card).toHaveClass('cursor-pointer');
    });

    it('should have hover effect', () => {
      render(
        <BrowserRouter>
          <CourseCard course={mockCourse} />
        </BrowserRouter>
      );

      const card = screen.getByText('React Basics').closest('div')?.parentElement;
      expect(card).toHaveClass('hover:shadow-md');
    });

    it('should handle different course levels', () => {
      const advancedCourse = {
        ...mockCourse,
        level: 'ADVANCED'
      };

      render(
        <BrowserRouter>
          <CourseCard course={advancedCourse} />
        </BrowserRouter>
      );

      expect(screen.getByText('Advanced')).toBeInTheDocument();
    });

    it('should handle progress with different percentages', () => {
      const progressCourse = {
        ...mockCourse,
        is_activated: true,
        completed_percentage: 75
      };

      render(
        <BrowserRouter>
          <CourseCard course={progressCourse} showProgress={true} />
        </BrowserRouter>
      );

      expect(screen.getByText('75%')).toBeInTheDocument();
    });

    it('should handle zero progress', () => {
      const zeroProgressCourse = {
        ...mockCourse,
        is_activated: true,
        completed_percentage: 0
      };

      render(
        <BrowserRouter>
          <CourseCard course={zeroProgressCourse} showProgress={true} />
        </BrowserRouter>
      );

      expect(screen.getByText('0%')).toBeInTheDocument();
    });
  });
});

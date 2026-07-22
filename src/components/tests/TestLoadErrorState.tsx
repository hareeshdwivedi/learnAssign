import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';

interface TestLoadErrorStateProps {
  /** Set when loading failed transiently; enables the Retry action. Empty means "not found". */
  loadError: string;
  onRetry: () => void;
}

/**
 * Centered fallback for the test detail screens. Distinguishes a genuine
 * "not found" from a transient load failure (which offers a Retry button).
 */
export function TestLoadErrorState({ loadError, onRetry }: TestLoadErrorStateProps) {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-md pt-20 text-center">
      {loadError ? (
        <>
          <p className="font-medium text-slate-700">Couldn't load this test.</p>
          <p className="mt-1 text-sm text-slate-500">{loadError}</p>
          <div className="mt-4 flex justify-center gap-3">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
            <Button onClick={onRetry}>Retry</Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-slate-500">Test not found.</p>
          <Button className="mt-4" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </>
      )}
    </div>
  );
}

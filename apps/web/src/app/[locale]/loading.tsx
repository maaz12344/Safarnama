import { Container } from '@/components/ui/Container';
import { LoadingState } from '@/components/ui/StateFeedback';

export default function LocaleLoading() {
  return (
    <Container className="py-16">
      <LoadingState
        title="Loading Safarnama"
        body="Fetching layout and platform diagnostics..."
      />
    </Container>
  );
}

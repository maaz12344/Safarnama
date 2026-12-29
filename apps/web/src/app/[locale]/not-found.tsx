import { Container } from '@/components/ui/Container';
import { NotFoundState } from '@/components/ui/StateFeedback';

export default function LocaleNotFound() {
  return (
    <Container className="py-16">
      <NotFoundState
        title="Page not found"
        body="The requested Safarnama page does not exist under this locale."
        actionLabel="Return to overview"
        href="/en"
      />
    </Container>
  );
}

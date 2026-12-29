import { Container } from '@/components/ui/Container';
import { NotFoundState } from '@/components/ui/StateFeedback';

export default function GlobalNotFound() {
  return (
    <Container className="py-20">
      <NotFoundState
        title="Page not found"
        body="The requested Safarnama route does not exist."
        actionLabel="Return to English overview"
        href="/en"
      />
    </Container>
  );
}

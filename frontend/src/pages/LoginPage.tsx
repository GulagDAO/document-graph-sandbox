import { Network } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <div className="w-full max-w-md space-y-8 text-center">
        {/* Hero Image */}
        <div className="mx-auto mb-8 flex justify-center">
          <img
            src="/assets/generated/graph-network-hero.dim_800x600.png"
            alt="Graph Network"
            className="h-48 w-auto rounded-2xl shadow-2xl"
          />
        </div>

        {/* Logo and Title */}
        <div className="space-y-4">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/70 shadow-lg">
            <Network className="h-12 w-12 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-foreground">Document Graph Sandbox</h1>
            <p className="mt-2 text-lg text-muted-foreground">
              Visualize & Connect Your Knowledge
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="grid gap-4 text-left">
          <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
            <img src="/assets/generated/document-icon.dim_64x64.png" alt="Documents" className="h-10 w-10" />
            <div>
              <h3 className="font-semibold text-foreground">Document Management</h3>
              <p className="text-sm text-muted-foreground">Create and organize your documents</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
            <img src="/assets/generated/relationship-icon.dim_64x64.png" alt="Relationships" className="h-10 w-10" />
            <div>
              <h3 className="font-semibold text-foreground">Build Relationships</h3>
              <p className="text-sm text-muted-foreground">Connect documents with meaningful links</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
            <img src="/assets/generated/search-icon.dim_64x64.png" alt="Search" className="h-10 w-10" />
            <div>
              <h3 className="font-semibold text-foreground">Powerful Search</h3>
              <p className="text-sm text-muted-foreground">Find documents quickly with filters</p>
            </div>
          </div>
        </div>

        {/* Login Button */}
        <Button
          size="lg"
          onClick={login}
          disabled={isLoggingIn}
          className="w-full text-lg"
        >
          {isLoggingIn ? 'Connecting...' : 'Login with Internet Identity'}
        </Button>

        {/* Footer */}
        <p className="text-sm text-muted-foreground">
          © 2025. Built with ❤️ using{' '}
          <a
            href="https://caffeine.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}

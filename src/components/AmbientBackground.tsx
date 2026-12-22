import React from 'react';

export const AmbientBackground: React.FC = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
      style={{
        backgroundImage: [
          'radial-gradient(60% 48% at 92% 8%, rgba(198, 20, 11, 0.34) 0%, rgba(229, 78, 21, 0.22) 26%, rgba(250, 204, 21, 0.11) 50%, rgba(250, 204, 21, 0.03) 72%, transparent 94%)',
          'radial-gradient(58% 48% at 8% 44%, rgba(250, 204, 21, 0.21) 0%, rgba(234, 88, 12, 0.19) 28%, rgba(198, 20, 11, 0.1) 54%, rgba(198, 20, 11, 0.02) 74%, transparent 94%)',
          'radial-gradient(64% 44% at 50% 26%, rgba(234, 88, 12, 0.08) 0%, rgba(250, 204, 21, 0.06) 40%, transparent 82%)',
          'radial-gradient(58% 46% at 88% 92%, rgba(220, 62, 16, 0.26) 0%, rgba(250, 204, 21, 0.13) 34%, rgba(250, 204, 21, 0.03) 64%, transparent 90%)',
        ].join(', '),
      }}
    />
  );
};

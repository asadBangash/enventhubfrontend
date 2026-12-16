import { useEffect, useRef } from 'react';

type Props = {
  action: string;
  method?: string;
  fields: Record<string, string>;
};

/** Auto-post to JazzCash / EasyPaisa hosted checkout */
export default function HostedGatewayForm({ action, method = 'POST', fields }: Props) {
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    ref.current?.submit();
  }, [action, fields]);

  return (
    <form ref={ref} action={action} method={method} className="hidden">
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
    </form>
  );
}
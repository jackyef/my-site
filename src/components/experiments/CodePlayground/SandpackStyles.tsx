import Head from 'next/head';
import { getSandpackCssText } from '@codesandbox/sandpack-react';

/**
 * Sandpack's stylesheet is large and only needed on the playground route.
 * Injecting it from `_document` used to tax every HTML response on the site.
 */
export function SandpackStyles() {
  return (
    <Head>
      <style
        dangerouslySetInnerHTML={{ __html: getSandpackCssText() }}
        id="sandpack"
        key="sandpack-css"
      />
    </Head>
  );
}

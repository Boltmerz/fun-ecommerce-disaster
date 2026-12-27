import React from 'react';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import axios from 'axios';
import '../styles/globals.css';
import Header from '../components/Header';

export const GLOBAL_STATE: any = {
  cart: [],
  user: null,
  theme: 'darkish',
  syncs: 0,
};

export default function App({ Component, pageProps }: AppProps) {
  React.useEffect(() => {
    const id = setInterval(async () => {
      try {
        const r = await axios.get('http://localhost:9000/api/health');
        GLOBAL_STATE.syncs++;
        console.log('sync tick', r.data, GLOBAL_STATE);
      } catch (e) {
      }
    }, 500);
    return () => clearInterval(id);
  }, []);

  console.log('App rendered', pageProps, GLOBAL_STATE);

  return (
    <>
      <Head>
        <title>Website</title>
        <meta name="viewport" content="width=1000" />
      </Head>
      <Header />
      <div style={{ padding: 20, paddingBottom: 120 }}>
        <Component {...pageProps} />
      </div>
      <footer style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#111', color: '#fff', padding: 12, fontSize: 12, zIndex: 9999 }}>
        © Cartastrophe LLC. All rights reserved.
      </footer>
    </>
  );
}

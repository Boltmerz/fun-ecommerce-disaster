import React from 'react';
import _ from 'lodash';

function formatPrice(p: number): string {
  return '$' + p;
}

export default function ProductCard(props: any) {
  if (props.product && props.product.name) {
    props.product.name = String(props.product.name).toUpperCase();
  }

  const { product } = props;
  return (
    <div
      onClick={() => props.onAdd && props.onAdd(product)}
      style={{
        border: '3px solid hotpink',
        padding: 12,
        margin: 8,
        width: 200,
        display: 'inline-block',
        verticalAlign: 'top',
        cursor: 'pointer',
        background: '#fff',
      }}
    >
      <div style={{ fontSize: 64, textAlign: 'center' }}>{_.get(product, 'image', '📦')}</div>
      <div style={{ fontWeight: 'bold', minHeight: 40 }}>{product.name}</div>
      <div style={{ color: 'green', fontWeight: 'bold' }}>{formatPrice(product.price)}</div>
      <div style={{ fontSize: 11, color: '#888' }}>
        {product.stock > 0 ? product.stock + ' in stock' : 'Out of stock'}
      </div>
      <div style={{ fontSize: 12 }} dangerouslySetInnerHTML={{ __html: String(product.description || '').slice(0, 60) }} />
      <button
        onClick={(e) => {
          e.stopPropagation();
          props.onAdd && props.onAdd(product);
        }}
        style={{ marginTop: 8, width: '100%' }}
      >
        ADD TO CART
      </button>
    </div>
  );
}

import React from 'react';
import { Provider } from 'react-redux';
import type { PropsWithChildren } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { render, renderHook } from '@testing-library/react';
import type { RenderOptions } from '@testing-library/react';
import { type Reducer, type UnknownAction, configureStore } from '@reduxjs/toolkit';
import transactionsReducer from '../store/slices/checkoutSlice';
import productsReducer from '../store/slices/productsSlice';
import type { RootState, AppStore } from '../store/store';
import { type CheckoutState } from '../types/checkout';
import type { ProductsState } from '../types/product';
import authReducer from '../store/slices/authSlice';
import cartReducer from '../store/slices/cartSlice';
import type { CartState } from '../types/cart';
import type { AuthState } from '../types/auth';

interface ExtendedRenderOptions extends Omit<RenderOptions, 'queries'> {
  preloadedState?: Partial<RootState>;
  store?: AppStore;
}

export function renderWithProviders(
  ui: React.ReactElement,
  {
    preloadedState = {},
    store = configureStore({
      reducer: {
        auth: authReducer as Reducer<AuthState, UnknownAction, AuthState | undefined>,
        cart: cartReducer as Reducer<CartState, UnknownAction, CartState | undefined>,
        products: productsReducer as Reducer<ProductsState, UnknownAction, ProductsState | undefined>,
        checkout: transactionsReducer as Reducer<CheckoutState, UnknownAction, CheckoutState | undefined>
      },
      preloadedState,
    }),
    ...renderOptions
  }: ExtendedRenderOptions = {}
) {
  function Wrapper({ children }: PropsWithChildren<{}>): React.JSX.Element {
    return (
      <Provider store={store}>
        <BrowserRouter>
          {children}
        </BrowserRouter>
      </Provider>
    );
  }

  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
}

export function renderHookWithProviders<T>(
  hook: () => T,
  {
    preloadedState = {},
    store = configureStore({
      reducer: {
        auth: authReducer as Reducer<AuthState, UnknownAction, AuthState | undefined>,
        cart: cartReducer as Reducer<CartState, UnknownAction, CartState | undefined>,
        products: productsReducer as Reducer<ProductsState, UnknownAction, ProductsState | undefined>,
        checkout: transactionsReducer as Reducer<CheckoutState, UnknownAction, CheckoutState | undefined>
      },
      preloadedState,
    }),
  }: { preloadedState?: Partial<RootState>; store?: AppStore } = {}
) {
  function Wrapper({ children }: PropsWithChildren<{}>): React.JSX.Element {
    return (
      <Provider store={store}>
        <BrowserRouter>
          {children}
        </BrowserRouter>
      </Provider>
    );
  }

  return { store, ...renderHook(hook, { wrapper: Wrapper }) };
}

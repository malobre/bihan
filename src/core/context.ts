// Symbol used to brand context `with` functions for runtime type checking
const CONTEXT_BRAND: unique symbol = Symbol("context");

type WithFn<TDataInitial extends object> = {
  <TDataNew extends object>(
    this: object,
    data: TDataNew,
  ): Context.Merge<TDataInitial, TDataNew>;
  readonly [CONTEXT_BRAND]: unknown;
};

// A context wrapper that provides type-safe context augmentation via the `.with()` method.
export type Context<TData extends object> = (TData extends object
  ? Omit<TData, keyof Intrinsics<TData>>
  : never) &
  Intrinsics<TData>;

export namespace Context {
  // The conditional distributes over union `TDataInitial`: without it, `Omit`
  // collapses disjoint unions to their common keys and the data is lost.
  export type MergeUnwrapped<
    TDataInitial extends object,
    TDataNew extends object,
  > = TDataInitial extends object
    ? Omit<TDataInitial, keyof TDataNew> & TDataNew
    : never;

  export type Merge<
    TDataInitial extends object,
    TDataNew extends object,
  > = TDataInitial extends object
    ? Context<MergeUnwrapped<TDataInitial, TDataNew>>
    : never;

  export type Unwrap<T> = T extends Context<infer TData> ? TData : never;
}

type Intrinsics<TData extends object> = {
  // Augments the context with additional data, merging and overriding properties
  readonly with: WithFn<TData>;
};

export const isContext = (value: unknown): value is Context<object> =>
  typeof value === "object" &&
  value !== null &&
  "with" in value &&
  typeof value.with === "function" &&
  CONTEXT_BRAND in value.with;

const createWithFn = (): WithFn<object> => {
  const withFn = function (this: object, ext: object) {
    const descriptors = {
      ...Object.getOwnPropertyDescriptors(this),
      ...Object.getOwnPropertyDescriptors(ext),
    };

    // biome-ignore lint/complexity/useLiteralKeys: index signature
    delete descriptors["with"];

    return Object.create(CONTEXT_PROTO, descriptors) as Context<object>;
  };

  const brandWithFn: (
    fn: Omit<WithFn<object>, typeof CONTEXT_BRAND>,
  ) => asserts fn is WithFn<object> = (fn) => {
    Object.defineProperty(fn, CONTEXT_BRAND, {
      value: undefined,
      writable: false,
      enumerable: false,
      configurable: false,
    });
  };

  brandWithFn(withFn);

  return withFn;
};

// Shared prototype for all contexts.
const CONTEXT_PROTO = Object.create(
  {},
  {
    with: {
      value: createWithFn(),
      enumerable: false,
      writable: false,
      configurable: false,
    },
  },
);

export const createContext: {
  <TData extends object>(data: TData): Context<TData>;

  // `data` is a spread-merge of `TDataInitial` then `TDataNew` (later keys
  // win), so the context data type is the distributed merge of both.
  <TDataInitial extends object, TDataNew extends object>(
    data: TDataInitial & TDataNew,
  ): Context<Context.MergeUnwrapped<TDataInitial, TDataNew>>;

  (data: object): Context<object>;
} = (data: object) => {
  const dataProto = Object.getPrototypeOf(data);

  if (dataProto !== Object.prototype && dataProto !== null) {
    throw new TypeError("data must be a plain object");
  }

  const descriptors = Object.getOwnPropertyDescriptors(data);

  // biome-ignore lint/complexity/useLiteralKeys: index signature
  delete descriptors["with"];

  return Object.create(CONTEXT_PROTO, descriptors) as Context<object>;
};

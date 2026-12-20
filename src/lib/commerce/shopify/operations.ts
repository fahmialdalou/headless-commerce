const IMAGE = /* GraphQL */ `
  fragment ImageFields on Image {
    url
    altText
    width
    height
  }
`;

const MONEY = /* GraphQL */ `
  fragment MoneyFields on MoneyV2 {
    amount
    currencyCode
  }
`;

const PRODUCT_CARD = /* GraphQL */ `
  fragment ProductCard on Product {
    id
    handle
    title
    productType
    availableForSale
    featuredImage {
      ...ImageFields
    }
    priceRange {
      minVariantPrice {
        ...MoneyFields
      }
      maxVariantPrice {
        ...MoneyFields
      }
    }
  }
`;

const PRODUCT = /* GraphQL */ `
  fragment ProductFields on Product {
    ...ProductCard
    vendor
    description
    descriptionHtml
    tags
    updatedAt
    seo {
      title
      description
    }
    options {
      name
      optionValues {
        name
      }
    }
    images(first: 10) {
      nodes {
        ...ImageFields
      }
    }
    variants(first: 100) {
      nodes {
        id
        title
        sku
        availableForSale
        selectedOptions {
          name
          value
        }
        price {
          ...MoneyFields
        }
        compareAtPrice {
          ...MoneyFields
        }
      }
    }
  }
`;

const CART = /* GraphQL */ `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    buyerIdentity {
      countryCode
    }
    cost {
      subtotalAmount {
        ...MoneyFields
      }
      totalAmount {
        ...MoneyFields
      }
    }
    lines(first: 100) {
      nodes {
        id
        quantity
        cost {
          amountPerQuantity {
            ...MoneyFields
          }
          totalAmount {
            ...MoneyFields
          }
        }
        merchandise {
          ... on ProductVariant {
            id
            title
            selectedOptions {
              name
              value
            }
            product {
              handle
              title
              featuredImage {
                ...ImageFields
              }
            }
          }
        }
      }
    }
  }
`;

const CART_ERRORS = /* GraphQL */ `
  fragment CartErrors on CartUserError {
    code
    field
    message
  }
`;

export const PRODUCT_QUERY = /* GraphQL */ `
  query Product($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...ProductFields
    }
  }
  ${PRODUCT}
  ${PRODUCT_CARD}
  ${IMAGE}
  ${MONEY}
`;

export const COLLECTIONS_QUERY = /* GraphQL */ `
  query Collections($country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    collections(first: 250, sortKey: TITLE) {
      nodes {
        handle
        title
        description
        updatedAt
        seo {
          title
          description
        }
        image {
          ...ImageFields
        }
      }
    }
  }
  ${IMAGE}
`;

export const COLLECTION_PRODUCTS_QUERY = /* GraphQL */ `
  query CollectionProducts(
    $handle: String!
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      products(first: 100, sortKey: $sortKey, reverse: $reverse) {
        nodes {
          ...ProductCard
        }
      }
    }
  }
  ${PRODUCT_CARD}
  ${IMAGE}
  ${MONEY}
`;

export const ALL_PRODUCTS_QUERY = /* GraphQL */ `
  query AllProducts($sortKey: ProductSortKeys, $reverse: Boolean, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    products(first: 100, sortKey: $sortKey, reverse: $reverse) {
      nodes {
        ...ProductCard
      }
    }
  }
  ${PRODUCT_CARD}
  ${IMAGE}
  ${MONEY}
`;

export const RECOMMENDATIONS_QUERY = /* GraphQL */ `
  query Recommendations($productId: ID!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    productRecommendations(productId: $productId, intent: RELATED) {
      ...ProductCard
    }
  }
  ${PRODUCT_CARD}
  ${IMAGE}
  ${MONEY}
`;

export const PRODUCT_HANDLES_QUERY = /* GraphQL */ `
  query ProductHandles($after: String) {
    products(first: 250, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        handle
        updatedAt
      }
    }
  }
`;

export const CART_QUERY = /* GraphQL */ `
  query Cart($cartId: ID!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    cart(id: $cartId) {
      ...CartFields
    }
  }
  ${CART}
  ${IMAGE}
  ${MONEY}
`;

export const CART_CREATE_MUTATION = /* GraphQL */ `
  mutation CartCreate($input: CartInput!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    cartCreate(input: $input) {
      cart {
        ...CartFields
      }
      userErrors {
        ...CartErrors
      }
    }
  }
  ${CART}
  ${CART_ERRORS}
  ${IMAGE}
  ${MONEY}
`;

export const CART_LINES_ADD_MUTATION = /* GraphQL */ `
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        ...CartErrors
      }
    }
  }
  ${CART}
  ${CART_ERRORS}
  ${IMAGE}
  ${MONEY}
`;

export const CART_LINES_UPDATE_MUTATION = /* GraphQL */ `
  mutation CartLinesUpdate(
    $cartId: ID!
    $lines: [CartLineUpdateInput!]!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        ...CartErrors
      }
    }
  }
  ${CART}
  ${CART_ERRORS}
  ${IMAGE}
  ${MONEY}
`;

export const CART_LINES_REMOVE_MUTATION = /* GraphQL */ `
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart {
        ...CartFields
      }
      userErrors {
        ...CartErrors
      }
    }
  }
  ${CART}
  ${CART_ERRORS}
  ${IMAGE}
  ${MONEY}
`;

export const COLLECTION_QUERY = /* GraphQL */ `
  query Collection($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      handle
      title
      description
      updatedAt
      seo {
        title
        description
      }
      image {
        ...ImageFields
      }
    }
  }
  ${IMAGE}
`;

export const CART_BUYER_IDENTITY_MUTATION = /* GraphQL */ `
  mutation CartBuyerIdentityUpdate(
    $cartId: ID!
    $buyerIdentity: CartBuyerIdentityInput!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity) {
      cart {
        ...CartFields
      }
      userErrors {
        ...CartErrors
      }
    }
  }
  ${CART}
  ${CART_ERRORS}
  ${IMAGE}
  ${MONEY}
`;

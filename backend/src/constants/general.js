module.exports = {
  ROLES: {
    ADMIN: 'admin',
    SELLER: 'seller',
    BUYER: 'buyer',
  },
  ORDER_STATUS: {
    PENDING_PAYMENT: 'pending_payment', // Waiting for buyer to pay
    PAID_ESCROW: 'paid_escrow',         // Funds held in escrow
    SHIPPED: 'shipped',                  // Seller shipped item
    DELIVERED: 'delivered',              // Item delivered, waiting buyer confirmation
    COMPLETED: 'completed',              // Buyer confirmed, funds released
    REFUND_REQUESTED: 'refund_requested',
    REFUND_APPROVED: 'refund_approved',
    REFUND_REJECTED: 'refund_rejected',
    DISPUTED: 'disputed',                // Escalated to admin
    REFUNDED: 'refunded',                // Funds returned to buyer
    CANCELLED: 'cancelled',
  },
  REFUND_REASONS: [
    'not_as_described',
    'damaged',
    'wrong_item',
    'missing_parts',
    'other',
  ],
  PAYMENT_METHODS: ['bank_transfer', 'ewallet'],
  // Auto-complete window for buyer after delivery (hours)
  SAFETY_NET_HOURS: 48,
};

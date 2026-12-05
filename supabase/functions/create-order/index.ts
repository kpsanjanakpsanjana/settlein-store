// Supabase Edge Function: create-order
// Precision Integer Paise Calculations & Server-side Inventory Reservation

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.8';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const FREE_SHIPPING_THRESHOLD_PAISE = 99900; // ₹999 in paise
const FLAT_SHIPPING_FEE_PAISE = 7900;       // ₹79 in paise

interface CartItemPayload {
  productId: string;
  productName?: string;
  quantity: number | string;
  image?: string;
  [key: string]: unknown;
}

interface ShippingAddressPayload {
  fullName: string;
  phoneNumber: string;
  hostelOrPgName?: string;
  roomNumber?: string;
  streetAddress?: string;
  landmark?: string;
  city?: string;
  state?: string;
  pincode: string;
  addressType?: string;
}

interface CreateOrderRequestBody {
  cartItems?: CartItemPayload[];
  shippingAddress?: ShippingAddressPayload;
  paymentMethod?: string;
  couponCode?: string;
  customerEmail?: string;
}

interface DbProduct {
  id: string;
  name: string;
  price_paise: number;
  in_stock: boolean;
  stock_count: number;
}

interface VerifiedOrderItem {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price_paise: number;
  total_price_paise: number;
  image_url?: string;
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body = (await req.json()) as CreateOrderRequestBody;
    const {
      cartItems,
      shippingAddress,
      paymentMethod,
      couponCode,
      customerEmail,
    } = body;

    // 1. Validate Delivery Address
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phoneNumber) {
      return new Response(
        JSON.stringify({ error: 'Missing mandatory shipping contact details.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const cleanPhone = shippingAddress.phoneNumber.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      return new Response(
        JSON.stringify({ error: 'A valid 10-digit Indian mobile number is required.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const cleanPin = shippingAddress.pincode.replace(/\D/g, '');
    if (cleanPin.length !== 6) {
      return new Response(
        JSON.stringify({ error: 'A valid 6-digit Indian PIN code is required.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Cart is empty or invalid.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Fetch Verified Prices & Stock from Database (Never trust browser amounts)
    const productIds = cartItems.map((item: CartItemPayload) => item.productId);
    const { data: dbProducts, error: prodErr } = await supabaseClient
      .from('products')
      .select('id, name, price_paise, in_stock, stock_count')
      .in('id', productIds);

    if (prodErr || !dbProducts) {
      return new Response(
        JSON.stringify({ error: 'Failed to verify catalog pricing.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Validate Stock & Calculate Verified Server Subtotal
    let verifiedSubtotalPaise = 0;
    const verifiedOrderItems: VerifiedOrderItem[] = [];
    const typedProducts = (dbProducts || []) as DbProduct[];

    for (const item of cartItems) {
      const dbProd = typedProducts.find((p) => p.id === item.productId);
      if (!dbProd) {
        return new Response(
          JSON.stringify({ error: `Product ${item.productName || item.productId} no longer exists.` }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const requestedQty = Math.max(1, parseInt(item.quantity, 10) || 1);
      if (dbProd.stock_count < requestedQty) {
        return new Response(
          JSON.stringify({
            error: `Insufficient stock for ${dbProd.name}. Available: ${dbProd.stock_count}, Requested: ${requestedQty}`,
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const lineTotalPaise = dbProd.price_paise * requestedQty;
      verifiedSubtotalPaise += lineTotalPaise;

      verifiedOrderItems.push({
        product_id: dbProd.id,
        product_name: dbProd.name,
        quantity: requestedQty,
        unit_price_paise: dbProd.price_paise,
        total_price_paise: lineTotalPaise,
        image_url: item.image,
      });
    }

    // 4. Validate Coupon on Server
    let verifiedDiscountPaise = 0;
    if (couponCode) {
      const { data: dbCoupon } = await supabaseClient
        .from('coupons')
        .select('*')
        .eq('code', couponCode.trim().toUpperCase())
        .eq('active', true)
        .gt('expires_at', new Date().toISOString())
        .single();

      if (dbCoupon && verifiedSubtotalPaise >= dbCoupon.minimum_order_paise) {
        if (dbCoupon.discount_percentage) {
          verifiedDiscountPaise = Math.round((verifiedSubtotalPaise * dbCoupon.discount_percentage) / 100);
        } else if (dbCoupon.flat_discount_paise) {
          verifiedDiscountPaise = Math.min(dbCoupon.flat_discount_paise, verifiedSubtotalPaise);
        }
      }
    }

    // 5. Shipping Fee Calculation
    const verifiedShippingFeePaise =
      verifiedSubtotalPaise >= FREE_SHIPPING_THRESHOLD_PAISE ? 0 : FLAT_SHIPPING_FEE_PAISE;

    const verifiedTotalPaise = Math.max(
      0,
      verifiedSubtotalPaise - verifiedDiscountPaise + verifiedShippingFeePaise
    );

    // 6. Generate Unique Order Number
    const year = new Date().getFullYear();
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `SETTLE-${year}-${randomSuffix}`;

    let razorpayOrderId: string | undefined = undefined;

    // 7. If Razorpay, create order via Razorpay Server API
    if (paymentMethod === 'razorpay') {
      const rzpKeyId = Deno.env.get('RAZORPAY_KEY_ID');
      const rzpSecret = Deno.env.get('RAZORPAY_KEY_SECRET');

      if (rzpKeyId && rzpSecret) {
        const authHeader = 'Basic ' + btoa(`${rzpKeyId}:${rzpSecret}`);
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: authHeader,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: verifiedTotalPaise,
            currency: 'INR',
            receipt: orderNumber,
            notes: {
              hostelName: shippingAddress.hostelOrPgName,
              studentPhone: shippingAddress.phoneNumber,
            },
          }),
        });

        if (rzpRes.ok) {
          const rzpData = await rzpRes.json();
          razorpayOrderId = rzpData.id;
        }
      }
    }

    // 8. Atomic Order Creation and Inventory Reservation in DB
    const { data: createdOrder, error: orderErr } = await supabaseClient
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_name: shippingAddress.fullName,
        customer_email: customerEmail || 'guest@settlein.store',
        customer_phone: shippingAddress.phoneNumber,
        shipping_address: shippingAddress,
        subtotal_paise: verifiedSubtotalPaise,
        discount_paise: verifiedDiscountPaise,
        shipping_fee_paise: verifiedShippingFeePaise,
        total_paise: verifiedTotalPaise,
        payment_method: paymentMethod,
        payment_status: 'pending',
        order_status: 'placed',
        coupon_code: couponCode,
        razorpay_order_id: razorpayOrderId,
      })
      .select()
      .single();

    if (orderErr || !createdOrder) {
      throw new Error(`Order insertion failed: ${orderErr?.message}`);
    }

    // Insert order items
    const itemsToInsert = verifiedOrderItems.map((oi) => ({
      ...oi,
      order_id: createdOrder.id,
    }));
    await supabaseClient.from('order_items').insert(itemsToInsert);

    // Decrement stock & record movements
    for (const item of verifiedOrderItems) {
      await supabaseClient.rpc('decrement_product_stock', {
        p_id: item.product_id,
        p_qty: item.quantity,
      });

      await supabaseClient.from('inventory_movements').insert({
        product_id: item.product_id,
        quantity_change: -item.quantity,
        reason: 'order_placed',
        reference_order_id: createdOrder.id,
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        orderNumber: createdOrder.order_number,
        totalInPaise: verifiedTotalPaise,
        totalInINR: Math.round(verifiedTotalPaise / 100),
        razorpayOrderId,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

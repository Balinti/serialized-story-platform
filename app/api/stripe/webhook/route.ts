import { NextRequest, NextResponse } from 'next/server';
import { getStripe, isStripeConfigured } from '@/lib/stripe';
import Stripe from 'stripe';

// Extended type for subscription data that may include fields not in the SDK types
interface SubscriptionData {
  id: string;
  status: string;
  items: { data: Array<{ price: { id: string } }> };
  current_period_end?: number;
  metadata?: { user_id?: string };
}

export async function POST(request: NextRequest) {
  if (!isStripeConfigured()) {
    console.warn('Stripe webhook received but Stripe is not configured');
    return NextResponse.json({ received: true });
  }

  const stripe = getStripe();
  if (!stripe) {
    console.warn('Stripe webhook received but Stripe client is not available');
    return NextResponse.json({ received: true });
  }

  const body = await request.text();
  const signature = request.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    if (webhookSecret && signature) {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } else {
      console.warn('Stripe webhook secret not configured, parsing event without verification');
      event = JSON.parse(body) as Stripe.Event;
    }
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutSessionCompleted(session);
        break;
      }
      case 'customer.subscription.updated': {
        const subscription = event.data.object as unknown as SubscriptionData;
        await handleSubscriptionUpdated(subscription);
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as unknown as SubscriptionData;
        await handleSubscriptionDeleted(subscription);
        break;
      }
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  } catch (error) {
    console.error('Error processing webhook:', error);
  }

  return NextResponse.json({ received: true });
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.user_id;
  if (!userId) {
    console.error('No user_id in checkout session metadata');
    return;
  }

  const subscriptionId = session.subscription as string;
  if (!subscriptionId) {
    console.error('No subscription ID in checkout session');
    return;
  }

  try {
    const { createServiceClient } = await import('@/lib/supabase/server');
    const supabase = await createServiceClient();

    const stripe = getStripe();
    if (!stripe) return;

    const subscriptionResponse = await stripe.subscriptions.retrieve(subscriptionId);
    const subscriptionData = subscriptionResponse as unknown as SubscriptionData;

    const { error } = await supabase.from('subscriptions').upsert({
      user_id: userId,
      stripe_customer_id: session.customer as string,
      stripe_subscription_id: subscriptionId,
      status: subscriptionData.status,
      price_id: subscriptionData.items.data[0]?.price.id,
      current_period_end: subscriptionData.current_period_end
        ? new Date(subscriptionData.current_period_end * 1000).toISOString()
        : null,
    }, {
      onConflict: 'user_id',
    });

    if (error) {
      console.error('Error upserting subscription:', error);
    }
  } catch (error) {
    console.error('Error handling checkout session completed:', error);
  }
}

async function handleSubscriptionUpdated(subscription: SubscriptionData) {
  const userId = subscription.metadata?.user_id;
  if (!userId) {
    console.log('No user_id in subscription metadata, skipping update');
    return;
  }

  try {
    const { createServiceClient } = await import('@/lib/supabase/server');
    const supabase = await createServiceClient();

    const { error } = await supabase
      .from('subscriptions')
      .update({
        status: subscription.status,
        price_id: subscription.items.data[0]?.price.id,
        current_period_end: subscription.current_period_end
          ? new Date(subscription.current_period_end * 1000).toISOString()
          : null,
      })
      .eq('stripe_subscription_id', subscription.id);

    if (error) {
      console.error('Error updating subscription:', error);
    }
  } catch (error) {
    console.error('Error handling subscription updated:', error);
  }
}

async function handleSubscriptionDeleted(subscription: SubscriptionData) {
  try {
    const { createServiceClient } = await import('@/lib/supabase/server');
    const supabase = await createServiceClient();

    const { error } = await supabase
      .from('subscriptions')
      .update({
        status: 'canceled',
      })
      .eq('stripe_subscription_id', subscription.id);

    if (error) {
      console.error('Error updating canceled subscription:', error);
    }
  } catch (error) {
    console.error('Error handling subscription deleted:', error);
  }
}

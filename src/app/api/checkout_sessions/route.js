import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe } from '@/lib/stripe'

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ''
).replace(/\/+$/, '')

const INTERNAL_API_SECRET = String(process.env.INTERNAL_API_SECRET || '').trim()

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}))
    const appointmentId = String(body?.appointmentId || '').trim()

    if (!appointmentId) {
      return NextResponse.json(
        { error: 'appointmentId is required' },
        { status: 400 }
      )
    }

    // Fetch the appointment from the backend so we use the real fee, never client-supplied prices
    const apptRes = await fetch(
      `${API_URL}/appointments/${encodeURIComponent(appointmentId)}`,
      {
        cache: 'no-store',
        headers: INTERNAL_API_SECRET ? { 'x-internal-secret': INTERNAL_API_SECRET } : {},
      }
    )

    if (!apptRes.ok) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      )
    }

    const apptJson = await apptRes.json()
    const appt = apptJson?.data || apptJson

    if (!appt || !appt._id) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      )
    }

    if (String(appt.paymentStatus || '').toLowerCase() === 'paid') {
      return NextResponse.json(
        { error: 'This appointment is already paid.' },
        { status: 400 }
      )
    }

    if (String(appt.status || '').toLowerCase() === 'cancelled') {
      return NextResponse.json(
        { error: 'This appointment was cancelled. Please book again.' },
        { status: 400 }
      )
    }

    const fee = Number(appt.fee)
    if (!Number.isFinite(fee) || fee <= 0) {
      return NextResponse.json(
        { error: 'Consultation fee must be greater than zero to pay online.' },
        { status: 400 }
      )
    }

    const headersList = await headers()
    const origin =
      headersList.get('origin') ||
      process.env.BETTER_AUTH_URL || ''

    const doctorId = encodeURIComponent(String(appt.doctorId || ''))
    const encodedAppointmentId = encodeURIComponent(appointmentId)

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: appt.patientEmail || undefined,
      client_reference_id: appointmentId,
      line_items: [
        {
          price_data: {
            currency: 'bdt',
            unit_amount: Math.round(fee * 100),
            product_data: {
              name: `${appt.doctorName || 'Specialist'} - ${appt.mode || 'Online'} Consultation`,
              description: `Date: ${appt.date || 'TBD'} | Time: ${appt.time || 'TBD'}`,
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        appointmentId,
      },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cancel?session_id={CHECKOUT_SESSION_ID}&appointmentId=${encodedAppointmentId}&doctorId=${doctorId}`,
    })

    return NextResponse.json({ url: session.url })
  } catch (err) {
    console.error('Stripe checkout session error:', err)
    return NextResponse.json(
      { error: err?.message || 'Failed to create checkout session' },
      { status: err?.statusCode || 500 }
    )
  }
}

import {
    createVehicleAnalysis,
    getVehicleAnalysis,
    getVehicleReport,
    parseVehicleListing,
    type VehicleAnalysisInput,
    type VehicleDecision,
  } from '@/services/vehicleAnalysis';

export function useCarCheck() {
    const parseNumber = (value?: string) => {
        if (!value?.trim()) return undefined
      
        const number = Number(value.replace(/[$,]/g, ''))
      
        return Number.isFinite(number) ? number : undefined
      }

    function buildPayload(
        vehicle: {
          listingId: string
          year: number
          make: string
          model: string
          askingPrice: number
          vin?: string
          trim?: string
          mileage?: number
          location?: string
          sourceName?: string
        }
      ): VehicleAnalysisInput {
        return {
          vehicle: {
            listing_id: vehicle.listingId,
            year: vehicle.year,
            make: vehicle.make.trim(),
            model: vehicle.model.trim(),
            asking_price: vehicle.askingPrice,
            currency: 'USD',
      
            ...(vehicle.vin && { vin: vehicle.vin }),
            ...(vehicle.trim && { trim: vehicle.trim }),
            ...(vehicle.mileage !== undefined && {
              mileage: vehicle.mileage,
            }),
            ...(vehicle.location && {
              location_region: vehicle.location,
            }),
            ...(vehicle.sourceName && {
              source_name: vehicle.sourceName,
            }),
      
            seller_type: 'unknown',
            title_status: 'unknown',
          },
        }
      }

        // URL submission:
  // Parse the listing, build the API payload, and retrieve the report.
  const handleUrlSubmit = async (values: Record<string, string>) => {
    const listingUrl = values.url?.trim()

    if (!listingUrl) {
      throw new Error('Please enter a vehicle listing URL.')
    }

    let parsedUrl: URL

    try {
      parsedUrl = new URL(listingUrl)
    } catch {
      throw new Error('Please enter a valid listing URL.')
    }

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new Error('Please enter a valid HTTP or HTTPS listing URL.')
    }

    const parsed = await parseVehicleListing(listingUrl)

    if (!parsed.year || !parsed.make || !parsed.model || parsed.asking_price == null) {
      throw new Error(
        'The listing did not provide enough vehicle information. Please enter the vehicle details manually.'
      )
    }

    const payload: VehicleAnalysisInput = {
      vehicle: {
        listing_id: listingUrl,
        year: parsed.year,
        make: parsed.make,
        model: parsed.model,
        asking_price: parsed.asking_price,
        currency: 'USD',
        ...(parsed.vin && { vin: parsed.vin }),
        ...(parsed.trim && { trim: parsed.trim }),
        ...(parsed.mileage != null && { mileage: parsed.mileage }),
        ...(parsed.location_region && {
          location_region: parsed.location_region,
        }),
        seller_type: parsed.seller_type ?? 'unknown',
        title_status: parsed.title_status ?? 'unknown',
        source_name: parsed.source_name || parsedUrl.hostname,
      },
    }

    // await runAnalysis(payload)
    const vehicle = payload.vehicle;

    setChat({
        summary: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
        email: values.email ?? "",
        kind: "url",
        initialMessage: [
            `Please analyze this vehicle listing: ${listingUrl}`,
            `Vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model}`,
            `Asking price: $${vehicle.asking_price.toLocaleString()}`,
            vehicle.mileage != null
            ? `Mileage: ${vehicle.mileage.toLocaleString()} miles`
            : "",
            vehicle.trim ? `Trim: ${vehicle.trim}` : "",
            vehicle.vin ? `VIN: ${vehicle.vin}` : "",
        ].filter(Boolean).join("\n"),
        payload,
    });
  }

      const setChat = (session: {
        summary: string;
        email: string;
        kind: "url" | "manual";
        initialMessage: string;
        payload: VehicleAnalysisInput;
      }) => {
        try {
          window.sessionStorage.setItem("carpal-chat", JSON.stringify(session));
          window.location.href = "/chat";
        } catch (error) {
          console.error("Could not start CarPal chat:", error);
          throw new Error("Could not save your vehicle information. Please try again.");
        }
      };

      // Manual submission:
  // Keep the ContactForm UI unchanged and only change its submission action.
  const handleManualSubmit = async (values: Record<string, string>) => {
    const year = parseNumber(values.year)
    const askingPrice = parseNumber(values.price)

    if (!year || !askingPrice) {
      throw new Error('Please provide a valid vehicle year and asking price.')
    }

    const mileage = parseNumber(values.mileage)

    const payload = buildPayload({
      listingId: `manual-${Date.now()}`,
      year,
      make: values.make ?? '',
      model: values.model ?? '',
      askingPrice,
      trim: values.trim?.trim() || undefined,
      vin: values.vin?.trim() || undefined,
      mileage,
      location: values.zip?.trim() || undefined,
      sourceName: 'Manual entry',
    })

    // await runAnalysis(payload)
    const vehicle = payload.vehicle;

    setChat({
        summary: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
        email: values.email ?? "",
        kind: "manual",
        initialMessage: [
            `Please analyze this vehicle using the details I entered.`,
            `Vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model}`,
            vehicle.trim ? `Trim: ${vehicle.trim}` : "",
            `Asking price: $${vehicle.asking_price.toLocaleString()}`,
            vehicle.mileage != null
            ? `Mileage: ${vehicle.mileage.toLocaleString()} miles`
            : "",
            vehicle.vin ? `VIN: ${vehicle.vin}` : "",
            vehicle.location_region ? `Location: ${vehicle.location_region}` : "",
        ].filter(Boolean).join("\n"),
        payload,
    });
  }
    return {
      handleUrlSubmit,
      handleManualSubmit,
    };
  }
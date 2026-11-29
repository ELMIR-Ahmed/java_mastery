package problems.modern;

/**
 * Les événements d'un paiement, dans une hiérarchie scellée. Fichier fourni : ne le modifiez pas.
 * Les records sont déclarés dans ce même fichier : la clause permits est alors facultative.
 */
public sealed interface PaymentEvent {

    String paymentId();

    record Authorized(String paymentId, long amountCents) implements PaymentEvent { }

    record Captured(String paymentId, long amountCents) implements PaymentEvent { }

    record Refunded(String paymentId, long amountCents, String reason) implements PaymentEvent { }

    record Failed(String paymentId, String reason) implements PaymentEvent { }
}

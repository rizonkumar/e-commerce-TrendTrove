import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Select, type SelectOption } from "@/components/ui/Select";
import { getErrorMessage } from "@/lib/api";
import { useUpdateOrderStatus } from "./queries";
import { allowedNextStatuses } from "./status";
import type { Order, OrderStatus } from "./types";

const describe = (status: OrderStatus, order: Order) => {
  switch (status) {
    case "Order Placed":
      return "Move onto the current order lifecycle";
    case "Processing":
      return "Being picked and packed";
    case "Shipped":
      return "Handed to the courier";
    case "Out for Delivery":
      return "With the courier for delivery today";
    case "Delivered":
      return order.paymentMethod === "COD" ? "Final. Also marks the cash as collected" : "Final";
    case "Cancelled":
      return order.paid ? "Final. Refund the payment separately" : "Final. Can't be undone";
  }
};

/** Offers only the moves the API allows, and confirms a cancellation before sending it. */
export const StatusPicker = ({ order }: { order: Order }) => {
  const update = useUpdateOrderStatus();
  const [next, setNext] = useState<OrderStatus | null>(null);
  const [confirming, setConfirming] = useState(false);
  const allowed = allowedNextStatuses({
    status: order.rawStatus,
    paymentMethod: order.paymentMethod,
    payment: order.paid,
  });

  if (allowed.length === 0) {
    return (
      <p className="border border-rule bg-surface px-4 py-3 text-sm text-muted">
        This order is {order.status.toLowerCase()}, so its status is final.
      </p>
    );
  }

  const options: SelectOption<OrderStatus>[] = allowed.map((status) => ({
    value: status,
    label: status,
    description: describe(status, order),
  }));
  const awaitingPayment = order.paymentMethod !== "COD" && !order.paid;

  const send = (status: OrderStatus) =>
    update.mutate(
      { orderId: order.id, status },
      {
        onSuccess: () => {
          toast.success(`Order ${order.number} is now ${status.toLowerCase()}`);
          setNext(null);
          setConfirming(false);
        },
        onError: () => setConfirming(false),
      },
    );

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Select
          label="Move to"
          options={options}
          value={next}
          onChange={(value) => {
            update.reset();
            setNext(value);
          }}
          placeholder="Choose the next status"
          disabled={update.isPending}
          className="flex-1"
        />
        <Button
          onClick={() => {
            if (!next) return;
            if (next === "Cancelled") setConfirming(true);
            else send(next);
          }}
          disabled={!next}
          loading={update.isPending && !confirming}
          className="sm:w-40"
        >
          Update status
        </Button>
      </div>
      {awaitingPayment && (
        <p className="text-xs text-muted">
          Awaiting {order.paymentMethod} payment, so this order can only be cancelled until it's
          paid.
        </p>
      )}
      {update.isError && (
        <p
          role="alert"
          className="border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {getErrorMessage(update.error)}
        </p>
      )}
      <ConfirmDialog
        open={confirming}
        title={`Cancel order ${order.number}?`}
        confirmLabel="Cancel order"
        tone="danger"
        loading={update.isPending}
        onConfirm={() => send("Cancelled")}
        onClose={() => setConfirming(false)}
      >
        <p>
          {order.customer.name}'s order of {order.itemCount}{" "}
          {order.itemCount === 1 ? "item" : "items"} will be cancelled. Cancelled is final: the
          order can't be moved to any other status afterwards.
          {order.paid && " The payment isn't refunded automatically."}
        </p>
      </ConfirmDialog>
    </div>
  );
};

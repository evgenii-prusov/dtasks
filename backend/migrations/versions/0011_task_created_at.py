"""Task created_at: when a task was added, so Review can show how long it has waited.

Backfill: tasks never recorded their creation time, and the ``task.create``
event carries no task id (the id is assigned by the insert). Task ids are
monotonic, though, so a task already existed at the first event that touched
it *or any later task*. That earliest ``received_at`` is an upper bound on the
creation time -- the backfilled age is "at least this old", never inflated.
Tasks older than the events table (0008) therefore all land on its first day.
Rows with no such event stay NULL and show no age.

Revision ID: 0011
Revises: 0010
Create Date: 2026-11-30
"""

from __future__ import annotations

import sqlalchemy as sa

from alembic import op

revision = "0011"
down_revision = "0010"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("tasks") as batch_op:
        batch_op.add_column(sa.Column("created_at", sa.DateTime(timezone=True), nullable=True))

    op.execute(
        """
        UPDATE tasks
        SET created_at = (
            SELECT MIN(events.received_at)
            FROM events
            WHERE events.entity_type = 'task' AND events.entity_id >= tasks.id
        )
        WHERE created_at IS NULL
        """
    )


def downgrade() -> None:
    with op.batch_alter_table("tasks") as batch_op:
        batch_op.drop_column("created_at")

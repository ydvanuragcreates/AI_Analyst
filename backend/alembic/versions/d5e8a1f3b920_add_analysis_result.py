"""add analyses.result -- the full Q&A result (findings, metrics, SQL, chart, follow-ups)

Revision ID: d5e8a1f3b920
Revises: b81f3d6a2c47
Create Date: 2026-11-26 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'd5e8a1f3b920'
down_revision: Union[str, Sequence[str], None] = 'b81f3d6a2c47'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("analyses") as batch_op:
        batch_op.add_column(sa.Column("result", sa.JSON(), nullable=True))


def downgrade() -> None:
    with op.batch_alter_table("analyses") as batch_op:
        batch_op.drop_column("result")

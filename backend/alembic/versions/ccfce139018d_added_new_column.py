"""Added new column

Revision ID: ccfce139018d
Revises: 32e0b9e1d490
Create Date: 2026-04-06 16:25:01.227241

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'ccfce139018d'
down_revision: Union[str, Sequence[str], None] = '32e0b9e1d490'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
     op.add_column(
        'users',  # 👈 change this
        sa.Column('sourabh', sa.Integer(), nullable=True)  # 👈 change type
    )


def downgrade():
    op.drop_column('users', 'sourabh')
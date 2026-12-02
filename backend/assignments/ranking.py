from decimal import Decimal


def team_key(team):
    """Priority key: (best average, second best average), higher wins."""
    averages = sorted(
        [m.student.average or Decimal('0') for m in team.members.all()],
        reverse=True,
    )
    averages += [Decimal('0')] * (2 - len(averages))
    return averages[0], averages[1]
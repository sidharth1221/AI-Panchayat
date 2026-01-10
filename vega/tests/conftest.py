import sys
import os
import pytest
from unittest.mock import AsyncMock, MagicMock

# Add the parent directory of 'vega' to sys.path so we can import 'vega' as a package
# Assuming we are running pytest from 'vega/tests' or 'vega'
# Structure:
# AI Panchayat/
#   vega/
#     __init__.py (maybe?)
#     worker.py
#     clients.py
#     tests/
#       conftest.py
current_dir = os.path.dirname(os.path.abspath(__file__))
# Go up two levels to get to 'AI Panchayat' root so 'from vega ...' works
sys.path.insert(0, os.path.abspath(os.path.join(current_dir, "../../")))

@pytest.fixture
def mock_redis(mocker):
    """Mocks the Upstash Redis client."""
    mock = mocker.patch("vega.worker.redis")
    mock.lpop = MagicMock(return_value=None)
    mock.set = MagicMock()
    mock.ping = MagicMock(return_value=True)
    return mock

@pytest.fixture
def mock_supabase(mocker):
    """Mocks the Supabase client."""
    mock = mocker.patch("vega.worker.supabase")
    mock_table = MagicMock()
    mock.table.return_value = mock_table
    # Mock chainable calls: table().insert().execute()
    mock_table.insert.return_value.execute.return_value = MagicMock(data=[])
    mock_table.select.return_value.eq.return_value.order.return_value.limit.return_value.execute.return_value = MagicMock(data=[])
    return mock

@pytest.fixture
def mock_clients(mocker):
    """Mocks all the AI clients in worker.py."""
    mocks = {
        "sanjaya": mocker.patch("vega.worker.sanjaya", new_callable=AsyncMock),
        "vayu": mocker.patch("vega.worker.vayu", new_callable=AsyncMock),
        "aryabhata": mocker.patch("vega.worker.aryabhata", new_callable=AsyncMock),
        "chanakya": mocker.patch("vega.worker.chanakya", new_callable=AsyncMock),
        "ramanujan": mocker.patch("vega.worker.ramanujan", new_callable=AsyncMock),
        "llama_guard": mocker.patch("vega.worker.llama_guard", new_callable=AsyncMock),
    }
    
    # Setup default happy path responses
    mocks["sanjaya"].generate.return_value = "Sanjaya Response"
    mocks["sanjaya"].synthesize.return_value = '{"analysis": "mock analysis", "summary": "mock summary", "final_verdict": "mock verdict", "dissenting_opinion": null, "citations": []}'
    mocks["sanjaya"].check_health.return_value = (True, "OK")

    mocks["vayu"].generate.return_value = "Vayu Response"
    mocks["vayu"].check_health.return_value = (True, "OK")

    mocks["aryabhata"].generate.return_value = "Aryabhata Response"
    mocks["aryabhata"].check_health.return_value = (True, "OK")

    mocks["chanakya"].generate.return_value = "Chanakya Response"
    mocks["chanakya"].check_health.return_value = (True, "OK")

    mocks["ramanujan"].generate.return_value = "Ramanujan Response"
    mocks["ramanujan"].check_health.return_value = (True, "OK")

    mocks["llama_guard"].check_safety.return_value = (True, "safe")
    mocks["llama_guard"].check_health.return_value = (True, "OK")

    return mocks

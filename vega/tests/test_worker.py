import pytest
import json
from unittest.mock import MagicMock, ANY
from vega.worker import check_system_health, process_job, distribute_tasks, classify_complexity

@pytest.mark.asyncio
async def test_system_health_healthy(mock_redis, mock_supabase, mock_clients):
    """Test that system health returns True when all components are healthy."""
    is_healthy = await check_system_health()
    assert is_healthy is True
    # Verify calls were made
    mock_redis.ping.assert_called_once()
    for client in mock_clients.values():
        client.check_health.assert_called_once()

@pytest.mark.asyncio
async def test_system_health_unhealthy_redis(mock_redis, mock_clients):
    """Test health check failure when Redis is down."""
    mock_redis.ping.side_effect = Exception("Connection Refused")
    is_healthy = await check_system_health()
    assert is_healthy is False

@pytest.mark.asyncio
async def test_process_job_simple_mode(mock_redis, mock_supabase, mock_clients):
    """Test processing a job classified as SIMPLE (Speed Mode)."""
    job_data = {
        "id": "job_123",
        "prompt": "What is 2+2?",
        "user_id": "user_1",
        "mode": "speed" # Should force SIMPLE
    }
    
    # Force classify_complexity to return SIMPLE (though mocked vayu would do it too)
    # But here we rely on the hardcoded check in classify_complexity first
    
    await process_job(job_data)
    
    # Assertions
    # 1. Llama Guard checked
    mock_clients["llama_guard"].check_safety.assert_called_once()
    
    # 2. Only Vayu should be called
    mock_clients["vayu"].generate.assert_called_once()
    mock_clients["aryabhata"].generate.assert_not_called()
    mock_clients["chanakya"].generate.assert_not_called()
    mock_clients["ramanujan"].generate.assert_not_called()
    mock_clients["sanjaya"].synthesize.assert_not_called() # No synthesis for simple queries? logic in worker.py check...
    
    # Wait, simple queries just return Vayu's response as verdict?
    # worker.py:206 verdict = vayu_response
    
    # 3. DB Insert (Verdict)
    mock_supabase.table.return_value.insert.assert_called()
    
    # 4. Redis Update
    mock_redis.set.assert_called_with("job:job_123", ANY)

@pytest.mark.asyncio
async def test_process_job_council_mode(mock_redis, mock_supabase, mock_clients):
    """Test processing a job in COUNCIL (Standard) Mode."""
    job_data = {
        "id": "job_456",
        "prompt": "Analyze the ethics of AI.",
        "user_id": "user_1",
        "mode": "council"
    }

    await process_job(job_data)

    # All Council members should be called
    mock_clients["vayu"].generate.assert_called_once()
    mock_clients["aryabhata"].generate.assert_called_once()
    mock_clients["chanakya"].generate.assert_called_once()
    mock_clients["ramanujan"].generate.assert_called_once()
    
    # Sanjaya should synthesize
    mock_clients["sanjaya"].synthesize.assert_called_once()

@pytest.mark.asyncio
async def test_process_job_unsafe_rejection(mock_clients, mock_supabase, mock_redis):
    """Test that unsafe prompts are rejected by Kavacha (Llama Guard)."""
    mock_clients["llama_guard"].check_safety.return_value = (False, "Hate Speech")
    
    job_data = {
        "id": "job_unsafe",
        "prompt": "Bad stuff",
        "user_id": "user_1"
    }
    
    await process_job(job_data)
    
    # Verify rejection verdict saved
    mock_supabase.table.return_value.insert.assert_called()
    call_args = mock_supabase.table.return_value.insert.call_args[0][0]
    # Since we encrypt, we can't check the text directly easily without mocking encrypt, 
    # but we can check the flow stopped before calling other models
    
    mock_clients["vayu"].generate.assert_not_called()
    mock_clients["sanjaya"].synthesize.assert_not_called()

@pytest.mark.asyncio
async def test_classify_complexity_api(mock_clients):
    """Test complexity classification via Vayu API when mode is not provided."""
    mock_clients["vayu"].generate.return_value = "SIMPLE"
    res = await classify_complexity("Hi there")
    assert res == "SIMPLE"
    
    mock_clients["vayu"].generate.return_value = "COMPLEX"
    res = await classify_complexity("Explain quantum gravity")
    assert res == "COMPLEX"

@pytest.mark.asyncio
async def test_distribute_tasks(mock_clients):
    """Test task distribution parsing."""
    mock_clients["sanjaya"].generate.return_value = '''
    Some text before [
        {"task": "Task 1", "model": "aryabhata"},
        {"task": "Task 2", "model": "chanakya"}
    ] some text after
    '''
    
    tasks = await distribute_tasks("Complex problem")
    assert len(tasks) == 2
    assert tasks[0]["model"] == "aryabhata"
    assert tasks[1]["model"] == "chanakya"

@pytest.mark.asyncio
async def test_distribute_tasks_fallback(mock_clients):
    """Test fallback when JSON parsing fails."""
    mock_clients["sanjaya"].generate.return_value = "Not a JSON list"
    
    tasks = await distribute_tasks("Complex problem")
    assert len(tasks) == 1
    assert tasks[0]["model"] == "vayu"

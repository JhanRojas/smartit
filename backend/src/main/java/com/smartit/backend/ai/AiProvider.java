package com.smartit.backend.ai;

import com.smartit.backend.ai.dto.AiProviderRequest;
import com.smartit.backend.ai.dto.AiProviderResponse;

public interface AiProvider {

    AiProviderResponse analyze(AiProviderRequest request);

}